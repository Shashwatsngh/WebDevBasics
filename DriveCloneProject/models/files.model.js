const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema({
    path: {
        type: String,
        required: [true, "File path is required"]
    }
    , originalname: {
        type: String,
        required: [true, "Original name is required"]
    }
    , user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User is required"]
    }
    
});
// user field is a reference to the user who uploaded the file
// it references the _id field in the User model
// ref is used to create a relationship between two models
// type in this case is ObjectId which is a special type in mongoose to store the id of a document in another collection in this case the id of the user who uploaded the file

const fileModel = mongoose.model("File", fileSchema);

module.exports = fileModel;