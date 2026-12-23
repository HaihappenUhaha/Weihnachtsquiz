"use strict";

// Temporary transport for small private quiz rounds. The broker only receives
// public keys, routing data and NaCl boxes. Never retain messages on the broker.
const QuizRelay = (() => {
  const encode = bytes => btoa(String.fromCharCode(...bytes))
    .replaceAll("/", "_").replaceAll("+", "-").replace(/=+$/, "");
  const decode = s => Uint8Array.from(atob(s.replaceAll("_", "/").replaceAll("-", "+")), c => c.charCodeAt(0));
  const keyOK = s => typeof s === "string" && /^[A-Za-z0-9_-]{43}$/.test(s);
  const channels = [
    { host: "public.cloud.shiftr.io", port: 443, path: "/", auth: {userName:"public",password:"public"} },
    { host: "broker.emqx.io", port: 8084, path: "/mqtt", auth: {} }
  ];
  function createKeys() {
    if (!window.nacl || !window.Paho) return null;
    const pair = nacl.box.keyPair();
    return {pub:encode(pair.publicKey), secret:pair.secretKey};
  }

  // A new guest key pair is used on every connection. A QR invitation pins
  // the host public key. Manual entry discovers the host in the room.
  function connect({room, keys, host, pin, server, ready, incoming, failed}) {
    const {host:domain, port, path, auth} = channels[server];
    const client = new Paho.Client(domain, port, path, "wq" + encode(nacl.randomBytes(14)));
    const root = "whq2/" + encode(nacl.hash(new TextEncoder().encode("Weihnachtsquiz/"+room))).slice(0,24);
    const inbox = root + "/in";
    const reply = pub => root + "/out/" + pub;
    const peers = new Map(), retired = new Set();
    let closed = false, started = false, lastHello = 0, selected = null;
    function publish(to, packet) {
      if (closed || !client.isConnected()) return;
      try { client.send(to, JSON.stringify(packet), 0, false); }
      catch { stop(true); }
    }
    function channel(pub) {
      const theirKey = decode(pub);
      if (theirKey.length !== 32) throw Error("Invalid key");
      const handlers = {};
      let sent = 0, received = 0, lastSeen = Date.now();
      const c = {
        open:true, relay:true,
        on(type, fn) {handlers[type] = fn;},
        send(data) {
          if (!c.open) return;
          const n = nacl.randomBytes(nacl.box.nonceLength);
          const raw = new TextEncoder().encode(JSON.stringify({seq:++sent, data}));
          const cipher = nacl.box(raw,n,theirKey,keys.secret);
          publish(host ? reply(pub) : inbox, {from:keys.pub, n:encode(n), body:encode(cipher)});
        },
        receive(packet) {
          const raw = nacl.box.open(decode(packet.body),decode(packet.n),theirKey,keys.secret);
          if (!raw) return;
          const {seq,data} = JSON.parse(new TextDecoder().decode(raw));
          if (!data || !Number.isSafeInteger(seq) || seq <= received || !c.open) return;
          received = seq;
          lastSeen = Date.now();
          if (data.type === "bye") return c.close(false);
          if (data.type === "ping") return c.send({type:"pong"});
          if (data.type !== "pong") handlers.data?.(data);
        },
        close(notify=true) {
          if (!c.open) return;
          if (notify) c.send({type:"bye"});
          c.open = false;
          peers.delete(pub);
          retired.add(pub);
          handlers.close?.();
        },
        check(now) {
          if (now-lastSeen > 35000) c.close(false);
          else if (!host) c.send({type:"ping"});
        }
      };
      return c;
    }
    function hello() {
      if (host || selected || closed || !started) return;
      lastHello = Date.now();
      publish(inbox, {from:keys.pub, hello:true, target:pin || ""});
    }
    function process(packet) {
      const pub = packet.from;
      if (!keyOK(pub) || pub===keys.pub || retired.has(pub)) return;
      if (host && packet.hello) {
        if (packet.target && packet.target!==keys.pub) return;
        publish(reply(pub),{from:keys.pub, welcome:true});
        return;
      }
      if (!host && packet.welcome && !selected && (!pin || pin===pub)) {
        selected = channel(pub);
        peers.set(pub,selected);
        incoming(selected);
        return;
      }
      if (typeof packet.body!=="string" || typeof packet.n!=="string") return;
      let c = peers.get(pub);
      if (!c && host && peers.size < 100) {
        c = channel(pub);
        incoming(c);
        // Only a valid encrypted join is allowed to create a persistent channel.
        c.receive(packet);
        if (c.open && c.bound) peers.set(pub,c);
        return;
      }
      c?.receive(packet);
    }
    client.onMessageArrived = msg => {
      if (closed || msg.retained) return;
      try {
        const input = msg.payloadString;
        if (input.length <= 64000) process(JSON.parse(input));
      } catch { /* Invalid or unrelated frame on the shared broker. */ }
    };
    const beat = setInterval(()=>{
      const now = Date.now();
      if (now-lastHello > 1800) hello();
      if (now-lastCheck >= 8000) {
        lastCheck = now;
        for (const c of peers.values()) c.check(now);
      }
    },1000);
    let lastCheck = Date.now();
    const timeout = setTimeout(()=>stop(true), 7500);
    function stop(report=false) {
      if (closed) return;
      closed = true;
      clearTimeout(timeout);
      clearInterval(beat);
      for (const c of peers.values()) c.close(false);
      try {client.disconnect();} catch {}
      if (report) failed();
    }
    client.onConnectionLost = ()=>stop(true);
    function subscribed() {
      if (closed) return;
      started = true;
      clearTimeout(timeout);
      ready();
      hello();
    }
    try {
      client.connect({...auth, useSSL:true, mqttVersion:4, cleanSession:true,
        timeout:6, keepAliveInterval:25, onFailure:()=>stop(true),
        onSuccess:()=>{
          if (closed) {client.disconnect();return;}
          client.subscribe(host ? inbox : reply(keys.pub), {
            qos:0, timeout:5, onSuccess:subscribed, onFailure:()=>stop(true)
          });
        }
      });
    } catch {queueMicrotask(()=>stop(true));}
    return {stop};
  }
  return {createKeys, connect, keyOK};
})();
