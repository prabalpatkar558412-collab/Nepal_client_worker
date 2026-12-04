import {test} from 'node:test';import assert from 'node:assert/strict';import {registrationSchema,resetSchema,recoverySchema} from '../src/validation/auth';
const valid={fullName:'Test User',email:'user@example.com',phone:'9841234567',company:'Test Company',password:'SecurePassword123',confirmPassword:'SecurePassword123',terms:true};
test('registration requires complete valid details',()=>{assert.equal(registrationSchema.safeParse(valid).success,true);for(const change of [{phone:'123'},{terms:false},{confirmPassword:'different'},{password:'weak'},{email:'invalid'}])assert.equal(registrationSchema.safeParse({...valid,...change}).success,false)});
test('recovery only needs email and reset requires matching strong passwords',()=>{assert.equal(recoverySchema.safeParse({email:valid.email}).success,true);assert.equal(resetSchema.safeParse({password:valid.password,confirmPassword:valid.password}).success,true);assert.equal(resetSchema.safeParse({password:valid.password,confirmPassword:'wrong'}).success,false)});

test('reset rejects each unmet requirement and empty or mismatching confirmation',()=>{
 for(const password of ['Short123A','alllowercase1234','ALLUPPERCASE1234','NoNumbersInThisPassword']){
  assert.equal(resetSchema.safeParse({password,confirmPassword:password}).success,false);
 }
 assert.equal(resetSchema.safeParse({password:valid.password,confirmPassword:''}).success,false);
 assert.equal(resetSchema.safeParse({password:valid.password,confirmPassword:valid.password}).success,true);
});
