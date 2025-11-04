const mongoose = require('mongoose');

const connection=mongoose.connect('mongodb://0.0.0.0/men')
.then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Could not connect to MongoDB', err));

module.exports=connection