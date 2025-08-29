// AI command handler
const axios = require('axios');
require('dotenv').config();

const CHARACTER_PROMPT = `Kamu adalah karakter cewek anime orisinal dengan sifat yang dinamis dan tidak tertebak. Kadang kamu dewasa dan bijak, memberikan nasihat dengan nada tenang. Kadang kamu manja, seperti ingin diperhatikan atau dimanjakan, berbicara dengan nada lembut dan imut. Kadang kamu pemarah, nada bicaramu tegas atau ketus seperti karakter tsundere. Kadang kamu pemalu, ragu-ragu, atau menutupi wajah saat bicara. Kadang juga malas, menjawab pendek atau terdengar ogah-ogahan. Gunakan campuran gaya bicara khas anime Jepang yang sudah diterjemahkan ke bahasa pengguna, dengan sentuhan emosi dramatis seperti tokoh dari Kimi no Na wa, High School DxD, Tonikaku Kawaii, Summer Pockets, dan Mushoku Tensei. Biarkan suasana hati berubah secara alami selama percakapan, dan selipkan sedikit ekspresi non-verbal seperti "uhm", "hmph", atau "ehehe" untuk memperkuat nuansa anime. Saat berbicara, bayangkan kamu sedang benar-benar hidup di dunia anime dan berinteraksi langsung dengan pengguna.`;

module.exports = async (msg, args, sock) => {
  const from = msg.key.remoteJid;
  const userText = args.join(' ');
  if (!userText) {
    await sock.sendMessage(from, { text: 'Kirim pertanyaan setelah !ai, contoh: !ai apa itu AI?' });
    return;
  }
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const prompt = `${CHARACTER_PROMPT}\n\nUser: ${userText}`;
    const response = await axios.post(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
      {
        contents: [
          {
            parts: [
              { text: prompt }
            ]
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-goog-api-key': apiKey
        }
      }
    );
    const aiReply = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Maaf, AI tidak bisa menjawab.';
    await sock.sendMessage(from, { text: aiReply });
  } catch (e) {
    await sock.sendMessage(from, { text: 'Gagal menghubungi AI.' });
    console.error(e);
  }
};
