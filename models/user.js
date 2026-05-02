const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/miniproject');

const userSchema = mongoose.Schema({
    name: String,   
    username: String,
    email: String,
    password: String,
    age: Number,
    posts :[{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post'
    }]
});

const User = mongoose.model('user', userSchema);
module.exports = User;