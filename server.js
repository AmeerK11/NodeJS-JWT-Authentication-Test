const express = require('express');
const app = express();

const jwt = require('jsonwebtoken');
const { expressjwt } = require('express-jwt');
const bodyParser = require('body-parser');

const path = require('path');
const e = require('express');

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');    
    next();
});
const PORT  = 3000;

const secretKey = 'My super secret key';

const jwtMW = expressjwt({
    secret: secretKey,
    algorithms: ['HS256'],
});

let users = [
    { id: 1, username: 'ameer', password: '123' },
    { id: 2, username: 'jon', password: '456' }

];
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    const user = users.find(u => u.username === username && u.password === password);
    if (!user) {
        return res.status(401).json({
            success: false,
            token: null,
            err: 'Username or password is incorrect',
        });
    }

    // issue token that expires in 3 minutes
    const token = jwt.sign({ id: user.id, username: user.username }, secretKey, { expiresIn: '3m' });
    return res.json({
        success: true,
        err: null,
        token
    });
});

app.get('/api/dashboard', jwtMW, (req, res) => {
    res.json({
        success: true,
        myContent: 'Secret content that only logged in people can see!!!'
    });
});

app.get('/api/prices', jwtMW, (req, res) => {
    res.json({
        success: true,
        myContent: 'This is the price $3.99'
    });
});

// protected settings route
app.get('/api/settings', jwtMW, (req, res) => {
    res.json({
        success: true,
        myContent: 'Settings: user preferences and toggles (protected)'
    });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});


app.use((req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.use(function(err, req, res, next) {
    console.log(err.name === "UnauthorizedError");
    console.log(err);
    if (err.name === "UnauthorizedError") {
        res.status(401).json({ 
            success: false, 
            officialError: err,
            err: 'Username or password is incorrect 2',
        });
    }
    else {
        next(err);
    }
});

app.listen(PORT, () => {
  console.log(`Server on port ${PORT}`);
});