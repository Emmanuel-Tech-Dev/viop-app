require('dotenv').config();

module.exports = {
  ari: {
    url:      process.env.ARI_URL,
    user:     process.env.ARI_USER,
    password: process.env.ARI_PASSWORD,
    app:      process.env.ARI_APP,
  },
  ami: {
    host:     process.env.AMI_HOST,
    port:     parseInt(process.env.AMI_PORT),
    user:     process.env.AMI_USER,
    password: process.env.AMI_PASSWORD,
  }
};
