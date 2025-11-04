const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    // defining the schema for the user model
    // type of each field and whether it is required or not

    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    }
    // ,
    // //here since we are using enum we need to define the values of the enum 
    // gender: {
    //     type: String,
    //     enum: ['Male', 'Female', 'Other'],
    //     required: true
    // }
});

// this will create a model named 'User' in the database with the above schema
const userModel = mongoose.model('User', userSchema);
// exporting the model to be used in other files
module.exports = userModel;