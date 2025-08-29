// Ping command handler
module.exports = async (msg, args, sock) => {
  const from = msg.key.remoteJid;
  const sender = msg.key.participant || msg.key.remoteJid;
  const userName = msg.pushName || '-';
  const now = new Date();
  const timeStr = now.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
  const start = Date.now();
  // Kirim pesan sementara untuk hitung latency
  const sentMsg = await sock.sendMessage(from, { text: 'Pinging...' });
  const latency = Date.now() - start;
  const text = `🏓 Pong!\nUser: ${userName}\nWaktu: ${timeStr}\nLatency: ${latency} ms`;
  await sock.sendMessage(from, { text }, { quoted: sentMsg });
};
