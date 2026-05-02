const express = require('express');
const app = express();
const port = 3000;

const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const path = require('path');
const userModel = require('./models/user');
const postModel = require('./models/post');
const cookieParser = require('cookie-parser');
const console = require('console');

app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.set('view engine', 'ejs');


function isLoggedIn(req, res, next) {
    const token = req.cookies.token;
    if (!token) {
        return res.redirect('/login');
    }
    jwt.verify(token, 'secret_key', (err, decoded) => {
        if (err) {
            return res.redirect('/login');
        }
        req.user = decoded;
        next();
    });
}


app.get('/', (req, res) => {
    res.render('index');
});

app.get('/login', (req, res) => {
    res.render('login');
});


app.get('/logout', (req, res) => {
    res.cookie('token',"");
    res.redirect('/login');
});

app.get('/profile', isLoggedIn, (req, res) => {
    console.log(req.user);
    res.render('profile', {user: req.user});
});



app.post('/register', async (req, res) => {
    let {name, username, email, password, age} = req.body;
    const  user = await userModel.findOne({email:req.body.email});
    if(user) return res.status(400).send('User already exists');
    
    bcrypt.hash(password, 10, async (err, hash) => {
        let user = await userModel.create({
            name,
            username,
            email,
            password: hash,
            age
        })
        const token = jwt.sign({ email:email, userid: user._id }, 'secret_key');
        res.cookie('token', token);
        res.send('User registered successfully');
    }) 
});

app.post('/login', async (req, res) => {
    const {email, password} = req.body;
    const user = await userModel.findOne({email:email});
    if(!user) return res.status(400).send('User not found');

    bcrypt.compare(password, user.password, (err, isMatch) => {
        if(!isMatch) return res.status(400).send('Invalid credentials');
        const token = jwt.sign({ email:email, userid: user._id }, 'secret_key');
        res.cookie('token', token);
        res.send('Login successful');
    });
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});