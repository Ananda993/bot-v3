require('dotenv').config();
const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const fs = require('fs');
const path = require('path');

// Load command handlers
defaultHandler = (msg, args, sock) => {};
const commands = {};
for (const file of fs.readdirSync(path.join(__dirname, 'commands'))) {
  if (file.endsWith('.js')) {
    commands[file.replace('.js', '')] = require('./commands/' + file);
  }
}

// Load event handlers
const groupEvent = require('./events/group-participants-update');
const db = require('./database/db');

let sock;
let reconnectAttempts = 0;
const MAX_RECONNECT = 5;
let authStatePromise;

function getRank(point) {
  if (point >= 5001 && point <= 9000) return 'Mulyono';
  if (point >= 2001) return 'SSS';
  if (point >= 1001) return 'SS';
  if (point >= 901) return 'S';
  if (point >= 701) return 'AAA';
  if (point >= 601) return 'AA';
  if (point >= 500) return 'A';
  if (point >= 390) return 'B';
  if (point >= 270) return 'C';
  if (point >= 160) return 'D';
  if (point >= 76) return 'E';
  if (point >= 1) return 'F';
  return '-';
}

async function startSock(forceFresh = false) {
  if (!authStatePromise || forceFresh) {
    authStatePromise = useMultiFileAuthState('auth');
  }
  const { state, saveCreds } = await authStatePromise;
  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    auth: state
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;
    if (qr) {
      console.log('Scan QR ini untuk login WhatsApp:');
      require('qrcode-terminal').generate(qr, { small: true });
    }
    if (connection === 'open') {
      reconnectAttempts = 0;
      console.log('Bot berhasil terhubung ke WhatsApp!');
    } else if (connection === 'close') {
      const status = lastDisconnect?.error?.output?.statusCode;
      console.log('Koneksi terputus. Status code:', status);
      if (status === 401) {
        console.log('Sesi tidak valid / logout. Menghapus folder auth & minta scan ulang.');
        try {
          fs.rmSync(path.join(__dirname, 'auth'), { recursive: true, force: true });
          authStatePromise = null; // reset state
        } catch (e) {
          console.error('Gagal hapus folder auth:', e);
        }
        setTimeout(() => startSock(true), 1000);
        return;
      }
      if (status === 515) {
        console.log('Stream error 515 terdeteksi. Mencoba retry dengan backoff...');
      }
      if (reconnectAttempts < MAX_RECONNECT) {
        const delay = 2000 * (reconnectAttempts + 1);
        reconnectAttempts++;
        console.log(`Percobaan reconnect #${reconnectAttempts} dalam ${delay} ms`);
        setTimeout(() => startSock(), delay);
      } else {
        console.log('Melebihi batas reconnect. Coba hapus folder auth atau tunggu beberapa saat.');
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    if (!messages || !messages[0]) return;
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;
    const from = msg.key.remoteJid;
    const isGroup = from.endsWith('@g.us');
    const sender = msg.key.participant || msg.key.remoteJid;
    let body = '';
    if (msg.message.conversation) body = msg.message.conversation;
    else if (msg.message.extendedTextMessage) body = msg.message.extendedTextMessage.text;
    else if (msg.message.imageMessage && msg.message.imageMessage.caption) body = msg.message.imageMessage.caption;
    else if (msg.message.videoMessage && msg.message.videoMessage.caption) body = msg.message.videoMessage.caption;

    if (isGroup && sender && !msg.key.fromMe) {
      const userId = sender;
      const userName = msg.pushName || '-';
      const addPoint = Math.floor(Math.random() * 2) + 1;
      db.run(
        'INSERT INTO users (id, name, point) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET point = point + ?, name = ?;',
        [userId, userName, addPoint, addPoint, userName]
      );
    }

    if (!body || !body.startsWith('!')) return;
    const args = body.slice(1).trim().split(/ +/);
    const command = args.shift().toLowerCase();
    if (commands[command]) {
      try {
        await commands[command](msg, args, sock);
      } catch (e) {
        await sock.sendMessage(from, { text: 'Terjadi error pada command.' });
        console.error(e);
      }
    }
  });

  sock.ev.on('group-participants.update', async (event) => {
    try {
      await groupEvent(event, sock);
    } catch (e) {
      console.error('Error group event:', e);
    }
  });
}

// Mulai
startSock();
