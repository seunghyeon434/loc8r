require('dotenv').config();
const createError = require('http-errors');
const express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors = require('cors');
const passport = require('passport'); // Required before the database models
require('./app_api/models/db');
require('./app_api/config/passport'); // Configuration after the database models

// var indexRouter = require('./routes/index');
//const indexRouter = require('./app_server/routes/index');
const apiRouter = require('./app_api/routes/index');
const usersRouter = require('./app_server/routes/users');

const app = express();
const corsOptions = {
  origin: '*',
  optionsSuccessStatus: 200 // For legacy browser support
};
app.use(cors(corsOptions));

app.use('/api', (req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  next();
});

app.set('views', path.join(__dirname, 'app_server', 'views'));
app.set('view engine', 'pug');
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'app_public', 'build')));
app.use(passport.initialize());

//app.use('/', indexRouter);
app.use('/api', apiRouter);
app.use('/users', usersRouter);

// app.get('*', function(req, res, next) {
//  res.sendFile(path.join(__dirname, 'app_public', 'build', 'index.html'));
// });

app.get(
  ['/about', '/location/:locationId', '/login', '/register'],
  (req, res) => {
    res.sendFile(path.join(__dirname, 'app_public', 'build', 'index.html'));
  }
);

// error handlers
// Catch unauthorised errors
app.use((err, req, res, next) => {
  if (err.name === 'UnauthorizedError') {
    res
      .status(401)
      .json({"message" : err.name + ": " + err.message, "student" : "학번: 2024810018, 이름: 김승현"});
  }
});

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
