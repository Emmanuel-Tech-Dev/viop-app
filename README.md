# Asterisk 21 Setup on WSL2 Ubuntu 24.04
> Complete working install guide — tested and verified

---

## Prerequisites
- Windows with WSL2 running Ubuntu 24.04
- Node.js and MySQL already installed

---

## Step 1 — Update System

```bash
sudo apt update && sudo apt upgrade -y
```

---

## Step 2 — Install Dependencies

```bash
sudo apt install -y build-essential wget curl git \
  libssl-dev libncurses5-dev libnewt-dev libxml2-dev \
  libsqlite3-dev uuid-dev libjansson-dev libedit-dev \
  libxslt1-dev libcurl4-openssl-dev subversion \
  sox mpg123 libspeex-dev libspeexdsp-dev \
  libogg-dev libvorbis-dev libportaudio2 \
  python3 python3-pip unixodbc unixodbc-dev
```

---

## Step 3 — Download Asterisk 21

```bash
cd /usr/src
sudo wget https://downloads.asterisk.org/pub/telephony/asterisk/asterisk-21-current.tar.gz
sudo tar -xzf asterisk-21-current.tar.gz
cd asterisk-21*/
```

---

## Step 4 — Install MP3 Support & Resolve Dependencies

```bash
sudo contrib/scripts/get_mp3_source.sh
sudo contrib/scripts/install_prereq install
```

> Enter your country code when prompted (e.g. `234` for Nigeria)

---

## Step 5 — Configure the Build

```bash
sudo ./configure --with-jansson-bundled
```

> You should see `configure: exit 0` at the end.

---

## Step 6 — Select Modules (menuselect)

```bash
sudo make menuselect
```

Make sure these are enabled inside the menu:

```
Add-on modules:     format_mp3
Applications:       app_confbridge, app_voicemail, app_dial, app_playback, app_record
Channel Drivers:    chan_pjsip
Resource modules:   res_ari, res_ari_channels, res_ari_bridges, res_ari_recordings,
                    res_pjsip, res_pjsip_session, res_http_websocket, res_srtp
```

Press `F12` or **Save & Exit** when done.

---

## Step 7 — Compile & Install

> This takes 5–15 minutes.

```bash
sudo make -j$(nproc)
sudo make install
sudo make samples
sudo make config
```

---

## Step 8 — Set Permissions

```bash
sudo groupadd asterisk 2>/dev/null || true
sudo useradd -r -d /var/lib/asterisk -g asterisk asterisk 2>/dev/null || true

sudo chown -R asterisk:asterisk /etc/asterisk
sudo chown -R asterisk:asterisk /var/lib/asterisk
sudo chown -R asterisk:asterisk /var/log/asterisk
sudo chown -R asterisk:asterisk /var/spool/asterisk
sudo chown -R asterisk:asterisk /usr/lib/asterisk
```

---

## Step 9 — Write Config Files

### `/etc/asterisk/asterisk.conf`

```bash
sudo tee /etc/asterisk/asterisk.conf > /dev/null <<'EOF'
[options]
astetcdir => /etc/asterisk
astmoddir => /usr/lib/asterisk/modules
astvarlibdir => /var/lib/asterisk
astdbdir => /var/lib/asterisk
astkeydir => /var/lib/asterisk
astdatadir => /var/lib/asterisk
astagidir => /var/lib/asterisk/agi-bin
astspooldir => /var/spool/asterisk
astrundir => /var/run/asterisk
astlogdir => /var/log/asterisk
runuser = asterisk
rungroup = asterisk
EOF
```

### `/etc/asterisk/http.conf`

```bash
sudo tee /etc/asterisk/http.conf > /dev/null <<'EOF'
[general]
enabled = yes
bindaddr = 0.0.0.0
bindport = 8088
tlsenable = no
EOF
```

### `/etc/asterisk/ari.conf`

```bash
sudo tee /etc/asterisk/ari.conf > /dev/null <<'EOF'
[general]
enabled = yes
pretty = yes

[voipapp]
type = user
password = voipapp_secret
password_format = plain
read_only = no
EOF
```

### `/etc/asterisk/manager.conf`

```bash
sudo nano /etc/asterisk/manager.conf
```

Clear the file and type this manually:

```ini
[general]
enabled = yes
port = 5038
bindaddr = 127.0.0.1

[voipmanager]
secret = manager_secret
read = all
write = all
```

### `/etc/asterisk/pjsip.conf`

```bash
sudo nano /etc/asterisk/pjsip.conf
```

Clear the file and paste:

```ini
[transport-udp]
type = transport
protocol = udp
bind = 0.0.0.0:5060

[transport-ws]
type = transport
protocol = ws
bind = 0.0.0.0:8088

[auth1001]
type = auth
auth_type = userpass
username = 1001
password = pass1001

[1001]
type = aor
max_contacts = 2
remove_existing = yes

[1001]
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
auth = auth1001
aors = 1001
callerid = "User One" <1001>

[auth1002]
type = auth
auth_type = userpass
username = 1002
password = pass1002

[1002]
type = aor
max_contacts = 2
remove_existing = yes

[1002]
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
auth = auth1002
aors = 1002
callerid = "User Two" <1002>
```

### `/etc/asterisk/extensions.conf`

```bash
sudo tee /etc/asterisk/extensions.conf > /dev/null <<'EOF'
[general]
static = yes
writeprotect = no

[from-internal]
exten => _1XXX,1,NoOp(Call to ${EXTEN})
 same => n,Dial(PJSIP/${EXTEN},30)
 same => n,GotoIf($["${DIALSTATUS}" = "BUSY"]?busy)
 same => n,GotoIf($["${DIALSTATUS}" = "NOANSWER"]?noanswer)
 same => n,Hangup()
 same => n(busy),VoiceMail(${EXTEN}@default,b)
 same => n,Hangup()
 same => n(noanswer),VoiceMail(${EXTEN}@default,u)
 same => n,Hangup()

exten => *98,1,NoOp(Voicemail check)
 same => n,VoiceMailMain(${CALLERID(num)}@default)
 same => n,Hangup()

exten => _9XXX,1,NoOp(Conference room ${EXTEN})
 same => n,ConfBridge(${EXTEN})
 same => n,Hangup()
EOF
```

### `/etc/asterisk/voicemail.conf`

```bash
sudo tee /etc/asterisk/voicemail.conf > /dev/null <<'EOF'
[general]
format = wav49|gsm|wav
serveremail = voip@localhost
attach = yes
maxmsg = 100
maxsecs = 300
minsecs = 2
maxlogins = 3

[default]
1001 => 1234,User One,userone@localhost
1002 => 1234,User Two,usertwo@localhost
EOF
```

---

## Step 10 — Set Config File Permissions
> Required so Node.js can dynamically add/remove extensions

```bash
sudo chown asterisk:asterisk /etc/asterisk/pjsip.conf
sudo chmod 664 /etc/asterisk/pjsip.conf
sudo chown asterisk:asterisk /etc/asterisk/voicemail.conf
sudo chmod 664 /etc/asterisk/voicemail.conf
sudo usermod -aG asterisk $USER
sudo usermod -aG asterisk root
```

---

## Step 11 — Start Asterisk

```bash
sudo asterisk -f &
```

> If it's already running, restart it:
```bash
sudo asterisk -rx "core restart now"
```

---

## Step 12 — Verify Everything Works

```bash
# Asterisk version
sudo asterisk -rx "core show version"

# HTTP/WebSocket on port 8088
curl http://localhost:8088/ari/api-docs/resources.json -u voipapp:voipapp_secret

# HTTP status
sudo asterisk -rx "http show status"

# SIP endpoints
sudo asterisk -rx "pjsip show endpoints"

# AMI settings
sudo asterisk -rx "manager show settings"

# MySQL database
mysql -u voip_user -pvoip_password -e "SHOW TABLES;" voip_app
```

---

## Useful Commands

```bash
# Enter Asterisk CLI
sudo asterisk -rvvv

# Watch live logs
sudo tail -f /var/log/asterisk/messages.log

# Reload SIP config (after editing pjsip.conf)
sudo asterisk -rx "module reload res_pjsip"

# Reload AMI
sudo asterisk -rx "module reload manager"

# Reload voicemail
sudo asterisk -rx "module reload app_voicemail"

# Show active calls
sudo asterisk -rx "core show channels"

# Show registered endpoints
sudo asterisk -rx "pjsip show contacts"
```

---

## Notes
- `manager.conf` must be typed manually in nano — the `tee` heredoc corrupts it
- `pjsip.conf` uses `ice_support = no` for local/WSL2 development
- `opus` codec is excluded — use only `ulaw` and `alaw` for WebRTC on localhost
- New extensions are added dynamically by Node.js via `sipConfigService.js` — no manual editing needed after initial setup
