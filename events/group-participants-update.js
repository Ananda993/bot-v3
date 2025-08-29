// Event handler untuk welcome/goodbye
const fs = require('fs');
const path = require('path');

module.exports = async (event, sock) => {
  const { id, participants, action } = event;
  const groupMetadata = await sock.groupMetadata(id).catch(() => null);
  const groupName = groupMetadata ? groupMetadata.subject : 'grup ini';
  for (const user of participants) {
    if (action === 'add') {
      // Welcome
      const text = `halo @${user.split('@')[0]}, selamat datang di ${groupName}, semoga betah ya..`;
      const image = fs.readFileSync(path.join(__dirname, '../image/welcome.jpeg'));
      await sock.sendMessage(id, {
        image: image,
        caption: text,
        mentions: [user]
      });
    } else if (action === 'remove') {
      // Goodbye
      const text = `sayonara @${user.split('@')[0]} semoga amal dan ibadahnya di terima disisi atmin...`;
      const image = fs.readFileSync(path.join(__dirname, '../image/goodbye.jpeg'));
      await sock.sendMessage(id, {
        image: image,
        caption: text,
        mentions: [user]
      });
    }
  }
};
