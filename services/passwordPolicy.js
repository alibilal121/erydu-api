function validateNewPassword(password) {
  let message;
  if(typeof password!=='string' || Array.from(password).length<15) message='Use at least 15 characters for the new password';
  else if(Buffer.byteLength(password,'utf8')>72) message='The new password is too long';
  if(message){const error=new Error(message);error.status=400;error.code='WEAK_PASSWORD';throw error;}
}
module.exports={validateNewPassword};