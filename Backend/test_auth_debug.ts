import User from './src/database/models/User';
import sequelize from './src/database/db';
import { AuthService } from './src/modules/auth/auth.service';

async function testRegister() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        const testEmail = `newuser_${Date.now()}@example.com`;
        const testPassword = 'Password123!';

        const result = await AuthService.register({
            email: testEmail,
            password: testPassword,
            name: 'Test User'
        });

        console.log('Registration successful!');
        console.log('User:', result.user.email);

        // Try login
        const loginResult = await AuthService.login(testEmail, testPassword);
        console.log('Login successful too!');

        process.exit(0);
    } catch (err) {
        console.error('Error during test:', err);
        process.exit(1);
    }
}

testRegister();
