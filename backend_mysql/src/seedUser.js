import { prisma } from "./config/db.js"
import bcrypt from 'bcryptjs'

const seed = async () => {
    const existingUser = await prisma.user.findUnique({
        where: {
            username: process.env.USER_USERNAME || ''
        }
    })

    if(existingUser) return console.log('User username already exists.');

    const USERNAME = process.env.USER_USERNAME || '';
    const PASSWORD = process.env.USER_PASSWORD || '';

    if(!USERNAME || !PASSWORD){
        console.log("User username or password not set in ENV.");
        process.exit(1);
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(PASSWORD, saltRounds);

    const user = await prisma.user.create({
        data: {
            username: USERNAME,
            password: hashedPassword
        }
    })

    console.log('User account created successfully');
    console.log('ID: ', user.id);
    console.log('Username: ', user.username);

    
}

seed()
    .catch((error) => {
        console.log('Error seeding in the database', error);
        process.exit(1);
    }).finally(async () => {
        await prisma.$disconnect();
    })
