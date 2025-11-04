const Firebase = require('firebase-admin');
const serviceAccount = require('../driveclone-52dc1-firebase-adminsdk-fbsvc-201f1004ea.json');

const firebase = Firebase.initializeApp({
  credential: Firebase.credential.cert(serviceAccount),
  storageBucket: "driveclone-52dc1.firebasestorage.app",
}); 

module.exports = Firebase;