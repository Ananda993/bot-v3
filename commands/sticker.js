// Sticker command handler
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const ffmpeg = require('fluent-ffmpeg');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');

async function saveMedia(msg, sock, type, filename) {
  const stream = await downloadContentFromMessage(msg.message[type], type.replace('Message', ''));
  const bufferArray = [];
  for await (const chunk of stream) bufferArray.push(chunk);
  fs.writeFileSync(filename, Buffer.concat(bufferArray));
}

module.exports = async (msg, args, sock) => {
  const from = msg.key.remoteJid;
  const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
  const quotedType = quoted && Object.keys(quoted)[0];

  // Sticker dari gambar
  if (quotedType === 'imageMessage') {
    const tempImg = './temp_sticker.jpg';
    const tempWebp = './temp_sticker.webp';
    await saveMedia({ message: quoted }, sock, 'imageMessage', tempImg);
    await sharp(tempImg).webp().toFile(tempWebp);
    const sticker = fs.readFileSync(tempWebp);
    await sock.sendMessage(from, { sticker: sticker });
    fs.unlinkSync(tempImg); fs.unlinkSync(tempWebp);
    return;
  }
  // Sticker dari video/gif
  if (quotedType === 'videoMessage') {
    const tempVid = './temp_sticker.mp4';
    const tempWebp = './temp_sticker.webp';
    await saveMedia({ message: quoted }, sock, 'videoMessage', tempVid);
    await new Promise((resolve, reject) => {
      ffmpeg(tempVid)
        .outputOptions([
          '-vcodec', 'libwebp',
          '-vf', 'scale=320:320:force_original_aspect_ratio=decrease,fps=15',
          '-loop', '0',
          '-ss', '0',
          '-t', '8',
          '-preset', 'default',
          '-an',
          '-vsync', '0'
        ])
        .toFormat('webp')
        .save(tempWebp)
        .on('end', resolve)
        .on('error', reject);
    });
    const sticker = fs.readFileSync(tempWebp);
    await sock.sendMessage(from, { sticker: sticker });
    fs.unlinkSync(tempVid); fs.unlinkSync(tempWebp);
    return;
  }
  // Sticker dari teks
  if (args.length > 0) {
    const text = args.join(' ');
    const tempPng = './temp_sticker.png';
    const tempWebp = './temp_sticker.webp';
    await sharp({
      create: {
        width: 512,
        height: 512,
        channels: 4,
        background: { r: 255, g: 255, b: 255, alpha: 0 }
      }
    })
      .composite([
        {
          input: Buffer.from(`<svg width='512' height='512'><text x='50%' y='50%' font-size='48' text-anchor='middle' fill='black' alignment-baseline='middle' font-family='sans-serif'>${text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</text></svg>`),
          top: 0,
          left: 0
        }
      ])
      .png()
      .toFile(tempPng);
    await sharp(tempPng).webp().toFile(tempWebp);
    const sticker = fs.readFileSync(tempWebp);
    await sock.sendMessage(from, { sticker: sticker });
    fs.unlinkSync(tempPng); fs.unlinkSync(tempWebp);
    return;
  }
  // Jika tidak ada media/teks
  await sock.sendMessage(from, { text: 'Balas gambar/video/gif/teks dengan !sticker untuk membuat sticker.' });
};
