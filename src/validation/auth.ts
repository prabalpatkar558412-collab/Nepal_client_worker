import {z} from 'zod';
export const strongPassword=z.string().min(12,'Use at least 12 characters').regex(/[A-Z]/,'Include an uppercase letter').regex(/[a-z]/,'Include a lowercase letter').regex(/[0-9]/,'Include a number');
export const credentials=z.object({email:z.email(),password:strongPassword});
export const loginSchema=z.object({email:z.string().trim().toLowerCase().min(1,'Enter your email address').pipe(z.email('Enter a valid email address')),password:z.string().min(1,'Enter your password')});
export const registrationSchema=credentials.extend({fullName:z.string().trim().min(2,'Enter your full name').max(120),phone:z.string().regex(/^9[678][0-9]{8}$/,'Enter a valid 10-digit Nepal mobile number'),company:z.string().trim().min(2,'Enter your organization name').max(160),confirmPassword:z.string(),terms:z.literal(true,{error:'Accept the terms to continue'})}).refine(d=>d.password===d.confirmPassword,{path:['confirmPassword'],message:'Passwords do not match'});
export const resetSchema=z.object({password:strongPassword,confirmPassword:z.string()}).refine(d=>d.password===d.confirmPassword,{path:['confirmPassword'],message:'Passwords do not match'});
export const recoverySchema=z.object({email:z.email()});
export type AuthValues={email?:string;password?:string;fullName?:string;phone?:string;company?:string;confirmPassword?:string;terms?:boolean};
