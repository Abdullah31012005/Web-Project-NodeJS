const express=require("express");
const cors=require("cors");
const app=express();
app.use(cors());
const mongoose=require("mongoose");
const { type } = require("os");
const { json } = require("body-parser");
const { log } = require("console");
const port=4000;
app.use(express.json());
//db connection

mongoose
  .connect("mongodb://localhost:27017/webproject")
  .then(() => console.log("MongoDB connected successfully!"))
  .catch((err) => console.error("Error in connection:", err));


const userSchema = new mongoose.Schema(
  {
    first_name: { type: String, required: true },
    last_name: { type: String, required: false },
    email: { type: String, required: true, unique: true },
    gender: { type: String, required: true },
    address:{type:String,required:true},
    password:{type: String, required:true  }
  },
  { timestamps: true }
);
const electronicsSchema=new mongoose.Schema({
name:{type:String,required:true,unique:true},
price:{type:Number,required:true},
stock:{type:Number,required:true},
image:{type:String,required:true},
category:{type:String,required:true},
description:{type:String,required:true}
})


const clothingSchema=new mongoose.Schema({
name:{type:String,required:true,unique:true},
price:{type:Number,required:true},
stock:{type:Number,required:true},
image:{type:String,required:true},
category:{type:String,required:true},
description:{type:String,required:true}
})


const fitnessSchema=new mongoose.Schema({
name:{type:String,required:true,unique:true},
price:{type:Number,required:true},
stock:{type:Number,required:true},
image:{type:String,required:true},
category:{type:String,required:true},
description:{type:String,required:true}
})

const cartItemSchema = new mongoose.Schema({
  productId: String,
  name: String,
  price: Number,
  quantity: Number,
  image:String
});

const cartSchema = new mongoose.Schema({
  userEmail: { type: String, required: true, unique: true },
  items: [cartItemSchema],
  totalAmount: Number
});
const wishlistItemSchema = new mongoose.Schema({
  productId: String,
  name: String,
  price: Number,
  image: String,
  category: String
});

const wishlistSchema = new mongoose.Schema({
  userEmail: { type: String, required: true, unique: true },
  items: [wishlistItemSchema]
});


const User = mongoose.model("User", userSchema);
const Elec=mongoose.model("Electronics",electronicsSchema);
const Cloth=mongoose.model("Clothing",clothingSchema);
const fit=mongoose.model("Fitness",fitnessSchema);
const cart=mongoose.model("cart",cartSchema);
const wishlist = mongoose.model("wishlist", wishlistSchema);
//routes
app.get("/",async(req,res)=>{
    const users=await User.find({})
    res.json(users);
})
//user auth & signup
app.post('/users/signup',async(req,res)=>{
    console.log(req.body); 
    const { first_name, last_name, email, gender,address,password } = req.body;
     
  if (!first_name || !last_name || !email || !gender|| !address || !password) {
    return res.status(400).json({ msg: "Missing required fields" });
  }
  try {
    const newUser = await User.create({ first_name, last_name, email, gender, address, password });
    console.log(newUser);
    res.status(201).json({ msg: "User created successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Error creating user", error: err });
  }
})
app.post('/users/login',async(req,res)=>{
    const {email,pass}=req.body;
    const user=await User.findOne({email:email,password:pass});
    if(user){
        res.status(200).json({msg:'user exists!'});
    }else{
        res.status(401).json({msg:'user does not exist!'});
    }
})

app.patch('/users/update',async(req,res)=>{
    const{email,name,password}=req.body;
    const user=await User.findOneAndUpdate({email:email},{$set:{name:name,password:password}});
    res.status(200).json({msg:'success!'});

})


app.post('/users/info', async (req, res) => {
  console.log(req.body);
    const {email} = req.body;
  if (!email) return res.status(400).json({ msg: "Email required" });

  try {
    const user = await User.findOne({ email:email });
    if (user) {
      res.status(200).json({
        first_name: user.first_name,
        email: user.email,
        password:user.password,
        address:user.address
      });
    } else {
      res.status(404).json({ msg: "User not found" });
    }
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
});

//for electronics
app.post('/products/electronics',async(req,res)=>{
    console.log(req.body);
    const {name,price,stock,image,category,description}=req.body;
    if(!name || !price || !stock || !image || !category || !description){
        return res.status(400).json({msg:'missing required fields'});
    }
    else{
        const newProduct=await Elec.create({name,price,stock,image,category,description});
        res.status(201).json({msg:'added suucessfully!'});
    }
})
//
app.get('/products/electronics',async(req,res)=>{
    const products=await Elec.find({});
    products.forEach(p => p.id = p._id); 
    console.log(products);
    res.json(products);
})
//
app.patch('/products/electronics/update/:id',async(req,res)=>{
    const id=req.params.id;
    const {name,price,stock,image,category,description}=req.body;
    await Elec.findByIdAndUpdate(id,{name:name,price:price,stock:stock,image:image,category:category,description:description});
    res.status(200).json({msg:'update product success!'});
})
//
app.delete('/products/electronics/:id',async(req,res)=>{
    const id=req.params.id;
    await Elec.findByIdAndDelete(id);
    res.status(200).json({msg:'deleted product successfully!'});
})
//
//for clothing

app.post('/products/clothing',async(req,res)=>{
    console.log(req.body);
    const {name,price,stock,image,category,description}=req.body;
    if(!name || !price || !stock || !image || !category || !description){
        return res.status(400).json({msg:'missing required fields'});
    }
    else{
        const newProduct=await Cloth.create({name,price,stock,image,category,description});
        res.status(201).json({msg:'added suucessfully!'});
    }
})
app.get('/products/clothing',async(req,res)=>{
    const products=await Cloth.find({});
    res.json(products);
})
app.patch('/products/clothing/update/:id',async(req,res)=>{
    const id=req.params.id;
    const {name,price,stock,image,category,description}=req.body;
    await Cloth.findByIdAndUpdate(id,{name:name,price:price,stock:stock,image:image,category:category,description:description});
    res.status(200).json({msg:'update product success!'});
})

app.delete('/products/clothing/:id',async(req,res)=>{
    const id=req.params.id;
    await Cloth.findByIdAndDelete(id);
    res.status(200).json({msg:'deleted product successfully!'});
})

//for fitness

app.post('/products/fitness',async(req,res)=>{
    console.log(req.body);
    const {name,price,stock,image,category,description}=req.body;
    if(!name || !price || !stock || !image || !category || !description){
        return res.status(400).json({msg:'missing required fields'});
    }
    else{
        const newProduct=await fit.create({name,price,stock,image,category,description});
        res.status(201).json({msg:'added suucessfully!'});
    }
})
app.get('/products/fitness',async(req,res)=>{
    const products=await fit.find({});
    res.json(products);
})
app.patch('/products/fitness/update/:id',async(req,res)=>{
    const id=req.params.id;
    const {name,price,stock,image,category,description}=req.body;
    await fit.findByIdAndUpdate(id,{name:name,price:price,stock:stock,image:image,category:category,description:description});
    res.status(200).json({msg:'update product success!'});
})
app.delete('/products/fitness/:id',async(req,res)=>{
    const id=req.params.id;
    await fit.findByIdAndDelete(id);
    res.status(200).json({msg:'deleted product successfully!'});
})
app.get('/users/info',async(req,res)=>{
    const{email}=req.body;
    const user=await User.find({email:email});
    if(user){
        res.status(200).json(user);
    }else{
        res.status(404).json({msg:'user not found'});
    }
})



//special
app.get('/products/:category/:id',async(req,res)=>{
    console.log(req.params);
    const {category}=req.params;
    console.log(category);
    const {id}=req.params;
    console.log(id);
    //console.log({category},{name});
    if(category==='electronics'){
        const product=await Elec.findOne({_id:id});
        console.log(product);
        if(!product){
            return res.status(404).json({msg:'electronics not found'});
        }else{
        res.status(200).json(product);
        }
    }
    else if(category==='clothing'){
        const product=await Cloth.findOne({_id:id});
        if(!product){
            res.status(404).json({msg:'product not found'});
        }else{
        res.status(200).json(product);
        }
    }
    else if(category==='fitness'){
        const product=await fit.findOne({_id:id});
        if(!product){
            res.status(404).json({msg:'product not found'});
            }else{
                res.status(200).json(product);
                }
    }
    else{
        res.status(404).json({msg:'category not found'});
    }
})


//for cart

app.get('/cart/:email',async(req,res)=>{
    const {email}=req.params;
    
    const art=await cart.findOne({userEmail:email});
    console.log(art);
    if(!art){
        res.status(404).json({msg:'cart not found'});
        }else{
            res.status(200).json(art);
            

        }
})

app.post('/cart', async (req, res) => {
  const { email, id, name, price, quantity,image } = req.body;

  try {
    let userCart = await cart.findOne({ userEmail: email });

    if (userCart) {
      const index = userCart.items.findIndex(item => item.productId === id);

      if (index !== -1) {
        userCart.items[index].quantity += quantity;
      } else {
        userCart.items.push({ productId: id, name, price, quantity,image });
      }
      userCart.totalAmount = userCart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

      await userCart.save();
      res.status(200).json({ message: 'Cart updated', cart: userCart });

    } else {
      const newCart = new cart({
        userEmail: email,
        items: [{ productId: id, name, price, quantity,image }],
        totalAmount: price * quantity
      });

      await newCart.save();
      res.status(201).json({ message: 'Cart created', cart: newCart });
    }

  } catch (error) {
    console.error('Error updating cart:', error);
    res.status(500).json({ message: 'Server error' });
  }
});



app.delete('/cart/remove', async (req, res) => {
  const { email, productId } = req.body;

  try {
    const userCart = await cart.findOne({ userEmail: email });
    if (!userCart) {
      return res.status(404).json({ msg: 'Cart not found' });
    }

    // Remove the item from the cart
    userCart.items = userCart.items.filter(item => item.productId !== productId);
    
    // Recalculate total amount
    userCart.totalAmount = userCart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    await userCart.save();
    res.status(200).json({ msg: 'Item removed from cart', cart: userCart });
  } catch (error) {
    console.error('Error removing item from cart:', error);
    res.status(500).json({ msg: 'Server error' });
  }
});


//wishlist


app.post('/wishlist', async (req, res) => {
  const { email, productId, name, price, image, category } = req.body;

  try {
    let userWishlist = await wishlist.findOne({ userEmail: email });

    if (!userWishlist) {
      userWishlist = new wishlist({
        userEmail: email,
        items: [{ productId, name, price, image, category }]
      });
    } else {
      const alreadyExists = userWishlist.items.some(item => item.productId === productId);
      if (alreadyExists) {
        return res.status(400).json({ msg: 'Item already in wishlist' });
      }

      userWishlist.items.push({ productId, name, price, image, category });
    }

    await userWishlist.save();
    res.status(200).json({ msg: 'Item added to wishlist', wishlist: userWishlist });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    res.status(500).json({ msg: 'Server error' });
  }
});


app.get('/wishlist/:email', async (req, res) => {
  const { email } = req.params;

  try {
    const userWishlist = await wishlist.findOne({ userEmail: email });
    if (!userWishlist) {
      return res.status(404).json({ msg: 'Wishlist not found' });
    }

    res.status(200).json(userWishlist);
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    res.status(500).json({ msg: 'Server error' });
  }
});




app.delete('/wishlist/remove', async (req, res) => {
  const { email, productId } = req.body;

  try {
    const userWishlist = await wishlist.findOne({ userEmail: email });
    if (!userWishlist) {
      return res.status(404).json({ msg: 'Wishlist not found' });
    }

    userWishlist.items = userWishlist.items.filter(item => item.productId !== productId);
    await userWishlist.save();

    res.status(200).json({ msg: 'Item removed from wishlist', wishlist: userWishlist });
  } catch (error) {
    console.error('Error removing item from wishlist:', error);
    res.status(500).json({ msg: 'Server error' });
  }
});

app.listen(port,()=>console.log(`connected to server at port: ${port}`));

