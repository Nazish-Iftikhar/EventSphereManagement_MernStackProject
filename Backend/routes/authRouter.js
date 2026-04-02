const express = require('express');
const Authentication = require('../middleware/Authentication');
const authRouter = express.Router();

authRouter.post('/register', Authentication.register.bind(Authentication));
authRouter.post('/login', Authentication.login.bind(Authentication));
authRouter.post('/logout', Authentication.logout.bind(Authentication));
authRouter.post('/forgot-password', Authentication.forgotPassword.bind(Authentication));
authRouter.post('/reset-password', Authentication.resetPassword.bind(Authentication));

module.exports = authRouter;