const bcrypt = require('bcrypt');

const password = 'admin123';
const hash = '$2b$10$QjU4omQh54LtTkwY0uFw7O8DqZ4xY7BcT0U5h2JkM9nPqR3sW6vXy';

bcrypt.compare(password, hash).then(function(result) {
  console.log('Password match:', result);
  
  if (!result) {
    console.log('Password does not match! Generating new hash...');
    bcrypt.hash(password, 10).then(function(newHash) {
      console.log('NEW_HASH=' + newHash);
    });
  }
});
