

let express=require('express');
let router=express.Router();
let passport=require('passport');
let User=require('../models/user').User; //

//Show login page
router.get('/login',(req,res)=>{
    if (req.user) return res.redirect('/');
    res.render('login',{title:'Login', message: req.flash('error')})
});

//Process the login form
router.post('/login', passport.authenticate('local',{
    successRedirect:'/sessions/new',
    failureRedirect:'/login',
    failureFlash:'Invalid username or password'
}));
//SHow the register page
router.get('/register', (req, res)=> {
    if (req.user) return res.redirect('/');
    res.render('register',{title:'Register', message: req.flash('error')});
});

//Process the register form: Creates the user in Atlas (password hashed) then log in

router.post('/register', async(req,res,next)=>{
    try{
        let newUser=new User({
            username:req.body.username,
            displayName:req.body.displayName
        });
        await User.register(newUser, req.body.password);
        req.login(newUser, err=> err ? next(err) : res.redirect('/sessions/new'));
    }catch(err){
        req.flash('error', err.message); //User with given username is registered
        res.redirect('register'); //send them back to the form
        
    }
});

//Log

router.get('/logout', (req,res, next)=>{
    req.logout(err=> err? next(err) : res.redirect('/'));

});

module.exports=router;
