let mongoose=require('mongoose');
let passportLocalMongoose=require('passport-local-mongoose');

let User=mongoose.Schema({
    username:
    {
        type:String,
        default:"",
        trim:true,
        require:'Username is required'
    },
    password:
    {
        type:String,
        default:"",
        trim:true,
        require:'Password is required'
    },
    displayName:
    {
        type:String,
        default:"",
        trim:true,
        require:'DisplayName is required'
    },
    created:
    {
        type:Date,
        default:Date.now
    },
    updated:
    {
        type:Date,
        default:Date.now
    }
},
{
    Collection:'user'

})
let options=({MissingPasswordError:'Wrong/Missing Password'});
User.plugin(passportLocalMongoose.default || passportLocalMongoose,options);
module.exports.User=mongoose.model('User', User)