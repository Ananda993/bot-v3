// Help command handler
const fs = require('fs');
const path = require('path');
module.exports = async (msg, args, sock) => {
  const from = msg.key.remoteJid;
  const image = fs.readFileSync(path.join(__dirname, '../image/help.jpeg'));
  const helpText = `🆘 *Bantuan & Penjelasan Fitur Bot* 🆘\n\n` +
    `*!ai [pertanyaan]*\nChat dengan AI karakter cewek anime orisinal. Jawaban AI akan berubah-ubah gaya bicara dan suasana hati seperti karakter anime.\n\n` +
    `*!sticker*\nBalas gambar/video/gif/teks dengan !sticker untuk membuat sticker WA.\n\n` +
    `*!point*\nLihat 10 user dengan poin terbanyak di grup (leaderboard).\n\n` +
    `*!poinku*\nCek jumlah poin dan rank kamu sendiri.\n\n` +
    `*!sendpoint [no hp] [jumlah]*\nTransfer poin ke user lain di grup. Format nomor tanpa +62/0.\n\n` +
    `*!menu*\nTampilkan daftar menu fitur bot.\n\n` +
    `*!help*\nTampilkan bantuan dan penjelasan fitur bot.\n\n` +
    `*!ping*\nCek waktu dan latency bot.\n\n` +
    `*Fitur Otomatis:*\n- Setiap chat di grup dapat 1–2 poin acak.\n- Rank otomatis: F, E, D, C, B, A, AA, AAA, S, SS, SSS, Mulyono.\n- Welcome & Goodbye otomatis dengan gambar.\n\n` +
    `Jika ada kendala, hubungi admin grup. Selamat mencoba!`;
  await sock.sendMessage(from, {
    image: image,
    caption: helpText
  });
};
