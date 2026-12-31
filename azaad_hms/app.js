const express = require('express')
const fs = require('fs')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const cookieparser = require('cookie-parser')
// all file reads 
const users = fs.readFileSync('database/users.json','utf-8')
const hostels = fs.readFileSync('database/hostels.json','utf-8')

// all predefines 
const chabi = "thisismychabi"
const server = express(); 


server.use(express.json({ limit: '100kb' }));
server.use(express.urlencoded({ extended: true }));
server.use(cookieparser())
server.set('view engine','ejs')


// all get routes for file render
server.get('/admin-register',(req,res)=>{
    res.render('AdminRegisterpage.ejs')
})

server.get('/common-login',(req,res)=>{
    res.render('commonloginpage.ejs')
})

server.get('/superadminpage',(req,res)=>{
    res.render('superadminpage.ejs')
})
server.get('/ractoradminpage',(req,res)=>{
    res.render('ractoradminpage.ejs')
})
server.get('/studentadminpage',(req,res)=>{
    res.render('studentadminpage.ejs')
})
server.get('/hosteladminpage',(req,res)=>{
    res.render('hosteladminpage.ejs')
})



// all post routes 
server.post('/admin-registration',(req,res)=>{
    const currentadmin = JSON.parse(users).find(ad => ad.user_email = req.body.adminemail)
    if(currentadmin != undefined){
       res.send('you are already registerd')
    }else{
     let userarr = JSON.parse(users)
        let hash = bcrypt.hashSync(req.body.adminpassword,6)
        userarr.push({
            user_id : userarr.length +1 , 
            user_name: req.body.adminname,
            user_email : req.body.adminemail,
            user_password : hash,
            role: 'admin'
        })

        fs.writeFileSync('database/users.json',JSON.stringify(userarr),'utf-8')
        res.send('Congratulations! You are Registered!!! ') 
    }

})


server.post('/common-login',(req,res)=>{
    // checking if user exists or not 
    if(req.body.loginrole == "hostel"){
        let currhostel = JSON.parse(hostels).find(hstl => hstl.hostel_email == req.body.loginemail)
        if(currhostel != undefined){
            let compare = bcrypt.compareSync(req.body.loginpassword, currhostel.hostel_password)
            if(compare == true){
                let token = jwt.sign({email: currhostel.hostel_email, role: currhostel.role},chabi,{expiresIn : '1d'})
                    res.cookie('jwttoken',token,{maxAge: 50000,httpOnly: true})
                    res.redirect('/hosteladminpage')
                }else{
                res.send('Invalid password')
            }
        
        }else{
            res.send('no hostels found !!')
        }
    }else{
        let curruser= JSON.parse(users).find(usr => usr.user_email == req.body.loginemail)
        if(curruser != undefined){
            let compare = bcrypt.compareSync(req.body.loginpassword, curruser.user_password)
            if(compare == true){
                let token = jwt.sign({email: curruser.user_email, role: curruser.role},chabi,{expiresIn : '1d'})
                    res.cookie('jwttoken',token,{maxAge: 50000,httpOnly: true})
                    
                    if(curruser.role == 'admin'){
                    res.redirect('/superadminpage')

                    }else if(curruser.role =='ractor'){
                    res.redirect('/ractoradminpage')

                    }else if(curruser.role == 'student'){
                    res.redirect('/studentadminpage')

                    }
                    
                }else{
                res.send('Invalid password')
            }
        
        }else{
            res.send('no User found !!')
        }  
    }


})








server.listen(5000,()=>{
    console.log("server is fired up!!!")
})