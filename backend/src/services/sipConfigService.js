const fs = require("fs");
const path = require("path");
const { getAmi } = require("./amiService");

const PJSIP_CONF = "/etc/asterisk/pjsip.conf";
const VOICEMAIL_CONF = "/etc/asterisk/voicemail.conf";

function generateExtensionBlock(extension, password, name) {
  return `
[auth${extension}]
type = auth
auth_type = userpass
username = ${extension}
password = ${password}

[${extension}]
type = aor
max_contacts = 2
remove_existing = yes

[${extension}]
type = endpoint
context = from-internal
disallow = all
allow = ulaw
allow = alaw
webrtc = yes
dtls_auto_generate_cert = yes
ice_support = no
media_use_received_transport = yes
rtp_symmetric = yes
force_rport = yes
rewrite_contact = yes
auth = auth${extension}
aors = ${extension}
callerid = "${name}" <${extension}>
`;
}

function extensionExists(extension) {
  const content = fs.readFileSync(PJSIP_CONF, "utf8");
  return content.includes(`[auth${extension}]`);
}

function addExtension(extension, password, name) {
  if (extensionExists(extension)) {
    console.log(`Extension ${extension} already exists in pjsip.conf`);
    return;
  }
  const block = generateExtensionBlock(extension, password, name);
  fs.appendFileSync(PJSIP_CONF, block, "utf8");
  console.log(`✅ Added extension ${extension} to pjsip.conf`);
}

function removeExtension(extension) {
  let content = fs.readFileSync(PJSIP_CONF, "utf8");

  // Remove auth block
  content = content.replace(
    new RegExp(`\\[auth${extension}\\][\\s\\S]*?(?=\\n\\[|$)`, "g"),
    "",
  );

  // Remove aor and endpoint blocks for this extension
  // We need to remove both [extension] blocks (aor + endpoint)
  const lines = content.split("\n");
  const result = [];
  let skipBlock = false;
  let blockName = "";

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line === `[${extension}]`) {
      skipBlock = true;
      blockName = extension;
      continue;
    }

    if (skipBlock && line.startsWith("[") && line !== `[${extension}]`) {
      skipBlock = false;
    }

    if (!skipBlock) result.push(lines[i]);
  }

  fs.writeFileSync(PJSIP_CONF, result.join("\n"), "utf8");
  console.log(`✅ Removed extension ${extension} from pjsip.conf`);
}

function addVoicemail(extension, name) {
  const content = fs.readFileSync(VOICEMAIL_CONF, "utf8");
  if (content.includes(`${extension} =>`)) return;
  const entry = `${extension} => 1234,${name},${extension}@localhost\n`;
  // Insert before end of [default] section
  const updated = content.replace(
    /(\[default\][^\[]*)/s,
    (match) => match + entry,
  );
  fs.writeFileSync(VOICEMAIL_CONF, updated, "utf8");
}

function removeVoicemail(extension) {
  let content = fs.readFileSync(VOICEMAIL_CONF, "utf8");
  content = content.replace(new RegExp(`${extension} =>.*\n`, "g"), "");
  fs.writeFileSync(VOICEMAIL_CONF, content, "utf8");
}

async function reloadSIP() {
  return new Promise((resolve, reject) => {
    const ami = getAmi();
    if (!ami) return reject(new Error("AMI not connected"));

    ami.action(
      { action: "Command", command: "module reload res_pjsip" },
      (err, res) => {
        if (err) return reject(err);
        console.log("✅ res_pjsip reloaded");
        resolve(res);
      },
    );
  });
}

async function reloadVoicemail() {
  return new Promise((resolve, reject) => {
    const ami = getAmi();
    if (!ami) return reject(new Error("AMI not connected"));

    ami.action(
      { action: "Command", command: "module reload app_voicemail" },
      (err, res) => {
        if (err) return reject(err);
        console.log("✅ voicemail reloaded");
        resolve(res);
      },
    );
  });
}

module.exports = {
  addExtension,
  removeExtension,
  addVoicemail,
  removeVoicemail,
  reloadSIP,
  reloadVoicemail,
};
