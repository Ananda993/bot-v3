// Menu command handler
const fs = require('fs');
const path = require('path');
module.exports = async (msg, args, sock) => {
  const from = msg.key.remoteJid;
  const image = fs.readFileSync(path.join(__dirname, '../image/halo.jpeg'));
  const menuText = `🌟 *Menu Bot WhatsApp* 🌟\n\n` +
    `1. *!ai [pertanyaan]*\n   Chat dengan AI karakter anime orisinal\n` +
    `2. *!sticker*\n   Balas gambar/video/gif/teks untuk membuat sticker\n` +
    `3. *!point*\n   Lihat 10 user dengan poin terbanyak (leaderboard)\n` +
    `4. *!poinku*\n   Cek poin dan rank kamu sendiri\n` +
    `5. *!sendpoint [no hp] [jumlah]*\n   Transfer poin ke user lain di grup\n` +
    `6. *!menu*\n   Tampilkan menu ini\n` +
    `7. *!help*\n   Bantuan dan penjelasan fitur\n` +
    `8. *!ping*\n   Cek detail waktu dan latency\n\n` +
    `🎉 *Fitur Otomatis:*\n- Welcome & Goodbye dengan gambar\n- Sistem rank & poin otomatis setiap chat di grup\n`;
  await sock.sendMessage(from, {
    image: image,
    caption: menuText
  });
};
