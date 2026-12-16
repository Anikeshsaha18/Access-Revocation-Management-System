const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env');
const contents = fs.readFileSync(envPath, 'utf8');
const existingCode = contents.match(/^ADMIN_SIGNUP_CODE=(.*)$/m);

if (existingCode && existingCode[1].trim()) {
  console.log('ADMIN_SIGNUP_CODE is already configured; no change made.');
} else {
  const code = crypto.randomBytes(24).toString('hex');
  const updated = existingCode
    ? contents.replace(/^ADMIN_SIGNUP_CODE=.*$/m, `ADMIN_SIGNUP_CODE=${code}`)
    : `${contents.trimEnd()}\nADMIN_SIGNUP_CODE=${code}\n`;
  fs.writeFileSync(envPath, updated);
  console.log('Added a generated ADMIN_SIGNUP_CODE to root .env; value withheld.');
}
