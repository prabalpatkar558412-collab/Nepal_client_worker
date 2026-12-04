"use client";

import { useEffect, useState, useRef } from 'react';





import Link from 'next/link';
import { motion } from 'motion/react';

import { useRouter } from 'next/navigation';

import { useForm, useWatch, type Resolver } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';

import { Eye, EyeOff, LoaderCircle, Mail, LockKeyhole, Fingerprint, ArrowRight, ArrowUpRight, ShieldCheck, KeyRound, CircleCheck, CircleAlert, ArrowLeft, Check, Circle } from 'lucide-react';

import { loginSchema, registrationSchema, resetSchema, recoverySchema, type AuthValues } from '@/validation/auth';

import { supabase } from '@/lib/supabase/browser';
import { configured as authConfigured } from '@/lib/supabase/config';

function GoogleIcon() { return <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-1.9 4.6-4.1 6v5h6.6c3.9-3.6 6.1-8.6 6.1-14.7Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2A20.4 20.4 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.6 27.7a12 12 0 0 1 0-7.4v-5.2H5.8a20 20 0 0 0 0 17.8Z"/><path fill="#EA4335" d="M24 11.9c3 0 5.6 1 7.7 3l5.8-5.8A19.5 19.5 0 0 0 24 4 20.4 20.4 0 0 0 5.8 15.1l6.8 5.2c1.6-4.8 6.1-8.4 11.4-8.4Z"/></svg>; }

export default function AuthForm({ mode, recoveryAllowed = false }: {

    mode: string;

    recoveryAllowed?: boolean;

}) {

    const router = useRouter();

    const errorRef = useRef<HTMLParagraphElement>(null);

    const [loginFailed, setLoginFailed] = useState(false);

    const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim();

    const signup = mode === 'signup', reset = mode === 'reset', forgot = mode === 'forgot', verify = mode === 'verify';

    const [confirmationVisible, setConfirmationVisible] = useState(false);
    const [visible, setVisible] = useState(false), [message, setMessage] = useState(''), [busy, setBusy] = useState(false), [remember, setRemember] = useState(false), [email, setEmail] = useState(''), [cooldown, setCooldown] = useState(0), [sent, setSent] = useState(false), [verified, setVerified] = useState(false);

    useEffect(() => { if (loginFailed && message)

        errorRef.current?.focus(); }, [loginFailed, message]);

    const schema = signup ? registrationSchema : reset ? resetSchema : forgot || verify ? recoverySchema : loginSchema;

    const { register, handleSubmit, control, formState: { errors } } = useForm<AuthValues>({ shouldFocusError: true, resolver: zodResolver(schema) as Resolver<AuthValues> });

    const password = useWatch({ control, name: 'password' }) || '';

    const confirmation = useWatch({ control, name: 'confirmPassword' }) || '';
    const requirements = [{label:'At least 12 characters', met:password.length >= 12},{label:'One uppercase letter',met:/[A-Z]/.test(password)},{label:'One lowercase letter',met:/[a-z]/.test(password)},{label:'One number',met:/[0-9]/.test(password)}];
    const strength = requirements.filter(r=>r.met).length;
    const resetValid = resetSchema.safeParse({password,confirmPassword:confirmation}).success;

    // Browser-only verification context is loaded after hydration.

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { setEmail(sessionStorage.getItem('verification-email') || ''); const params = new URLSearchParams(location.search); setVerified(params.get('success') === '1'); if (params.get('success') === 'password-reset') setMessage('Password updated successfully. Sign in with your new password.'); if (params.has('error'))

        setMessage(params.get('error') === 'recovery' ? 'This recovery link is invalid or expired. Request a new link.' : 'Authentication could not be completed. Please try again.'); }, []);

    useEffect(() => { if (cooldown <= 0)

        return; const timer = setTimeout(() => setCooldown(cooldown - 1), 1000); return () => clearTimeout(timer); }, [cooldown]);

    const configured = authConfigured();

    async function submit(data: AuthValues) {

        setBusy(true);

        setMessage('');

        setLoginFailed(false);

        try {

            const client = supabase();

            if (signup) {

                const { error } = await client.auth.signUp({ email: data.email!, password: data.password!, options: { emailRedirectTo: location.origin + '/auth/callback', data: { full_name: data.fullName, phone: '+977' + data.phone, requested_organization: data.company, terms_accepted_at: new Date().toISOString() } } });

                if (error)

                    throw error;

                sessionStorage.setItem('verification-email', data.email!);

                router.push('/verify-email');

                return;

            }

            if (forgot) {

                const { error } = await client.auth.resetPasswordForEmail(data.email!, { redirectTo: location.origin + '/auth/callback?next=/reset-password' });

                if (error)

                    throw error;

                setSent(true);

                setMessage('If an account exists for this address, a password reset link has been sent.');

                return;

            }

            if (reset) {
                if (!recoveryAllowed || !resetValid) throw new Error('Use a valid recovery link and matching passwords.');

                const { error } = await client.auth.updateUser({ password: data.password! });

                if (error)

                    throw error;

                await fetch('/auth/recovery', { method: 'DELETE' });

                await client.auth.signOut();

                setSent(true);

                setMessage('Password updated. Sign in with your new password.');

                router.push('/login?success=password-reset');

                return;

            }

            const { error } = await client.auth.signInWithPassword({ email: data.email!, password: data.password! });

            if (error) {

                sessionStorage.setItem('verification-email', data.email!);

                setLoginFailed(true);

                setMessage(error.code === 'email_not_confirmed' ? 'Please verify your email before signing in. Check your inbox or request another verification email.' : error.status === 429 ? 'Too many attempts, try again in 1 minute.' : 'Email or password is incorrect');

                return;

            }

            const result = await fetch('/auth/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ remember }) });

            if (!result.ok)

                throw new Error('Unable to establish your session. Please try again.');

            const session = await result.json();

            if (session.redirect === '/pending-approval') {

                sessionStorage.setItem('approval-message', 'Your account is waiting for administrator approval.');

            }

            router.push(session.redirect || '/dashboard');

            router.refresh();

        }

        catch (e) {

            if (mode === 'login') {

                setLoginFailed(true);

                setMessage('Unable to sign in right now. Please try again.');

            }

            else {

                setMessage(e instanceof Error ? e.message : 'Unable to complete request. Please try again.');

            }

        }

        finally {

            setBusy(false);

        }

    }

    async function google() { setBusy(true); setMessage(''); try {

        const { error } = await supabase().auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/auth/callback' } });

        if (error)

            throw error;

    }

    catch (e) {

        setMessage(e instanceof Error ? e.message : 'Google sign-in failed');

        setBusy(false);

    } }

    async function resend() { if (!email || cooldown)

        return; setBusy(true); try {

        const { error } = await supabase().auth.resend({ type: 'signup', email, options: { emailRedirectTo: location.origin + '/auth/callback' } });

        if (error)

            throw error;

        setMessage('If verification is needed, a new email has been sent.');

        setCooldown(60);

    }

    catch (e) {

        setMessage(e instanceof Error ? e.message : 'Unable to resend email');

    }

    finally {

        setBusy(false);

    } }

    function field(name: keyof AuthValues, label: string, type = 'text', autoComplete?: string) { return <div className="field" key={name}><label htmlFor={name}>{label}</label><div className={'input-shell ' + (type === 'password' ? 'password' : '')}>{type === 'email' && <Mail className="field-icon" size={17} aria-hidden="true"/>}{type === 'password' && <LockKeyhole className="field-icon" size={17} aria-hidden="true"/>}<input placeholder={type === 'email' ? 'name@company.com' : type === 'password' ? 'Enter your password' : undefined} id={name} type={type === 'password' && (name === 'confirmPassword' ? confirmationVisible : visible) ? 'text' : type} autoComplete={autoComplete} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? name + '-error' : undefined} {...register(name)}/>{type === 'password' && <button type="button" aria-label={(name === 'confirmPassword' ? confirmationVisible : visible) ? 'Hide password' : 'Show password'} aria-pressed={name === 'confirmPassword' ? confirmationVisible : visible} onClick={() => name === 'confirmPassword' ? setConfirmationVisible(!confirmationVisible) : setVisible(!visible)}>{(name === 'confirmPassword' ? confirmationVisible : visible) ? <EyeOff size={18}/> : <Eye size={18}/>}</button>}</div>{errors[name] && <small id={name + '-error'} role="alert">{errors[name]?.message}</small>}</div>; }

    const title = signup ? 'Create your account' : forgot ? 'Forgot password?' : reset ? 'Set a new password' : verify ? verified ? 'Email verified' : 'Check your inbox' : 'Welcome back.';

    return <motion.div className={'auth-card premium-auth' + (signup ? ' registration-card' : '') + (forgot || reset ? ' recovery-card' : '')} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.28}}><motion.div className="auth-security-icon" initial={{opacity:0,scale:.9}} animate={{opacity:1,scale:1}} transition={{duration:.25,delay:.08}}>{forgot || reset ? <KeyRound size={22} aria-hidden="true"/> : <Fingerprint size={24} aria-hidden="true"/>}</motion.div><span className="eyebrow">HR NEPAL / WORKSPACE</span><div className="auth-title-mask"><h2>{title}</h2></div><p className="muted">{signup ? 'Register your details. ERP access requires administrator approval.' : forgot ? 'Enter your registered email to receive a recovery link.' : reset ? 'Choose a strong password to secure your account.' : verify ? 'Verify your email before continuing to account approval.' : 'Enter your credentials to access your recruitment workspace.'}</p>{!configured && <div className="notice" role="status">{process.env.NODE_ENV === 'development' ? <>Developer setup: add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to <code>.env.local</code> to enable sign-in.</> : 'Sign-in is temporarily unavailable. Please try again shortly or contact your administrator.'}</div>}

    {verify ? <><p>{verified ? 'Your email is verified. Sign in to continue.' : <>A verification email has been requested for <strong>{email || 'your registered address'}</strong>. Check your inbox and spam folder.</>}</p>{!verified && <button className="primary" disabled={!configured || !email || busy || cooldown > 0} onClick={resend}>{cooldown ? `Resend in ${cooldown}s` : 'Resend verification email'}</button>}<p><Link href="/register">Change email or register again</Link></p></> : reset && !recoveryAllowed ? <div className="notice"><CircleAlert size={18} aria-hidden="true"/> This recovery session is missing or expired. <Link href="/forgot-password">Request a new reset link</Link>.</div> : <><form onSubmit={handleSubmit(submit)} aria-busy={busy} noValidate><fieldset disabled={busy || sent} className="auth-fields"><div className="auth-form-grid">{signup && field('fullName', 'Full name', 'text', 'name')}{!reset && field('email', signup ? 'Work email' : 'Email address', 'email', 'email')}{signup && <>{field('phone', 'Nepal mobile number (+977)', 'tel', 'tel-national')}{field('company', 'Company or organization name', 'text', 'organization')}</>}{!forgot && field('password', reset ? 'New password' : 'Password', 'password', signup || reset ? 'new-password' : 'current-password')}{(signup || reset) && field('confirmPassword', reset ? 'Confirm new password' : 'Confirm password', 'password', 'new-password')}</div>{(signup || reset) && <div className="password-guidance"><div className="strength" aria-label={`Password strength ${strength} of 4`}>{[1,2,3,4].map(n=><span key={n} className={strength >= n ? 'filled' : ''}/>)}</div><p className="password-help">{strength === 4 ? 'Password requirements met' : 'Use 12+ characters with uppercase, lowercase and a number.'}</p>{reset && <><ul className="password-requirements" aria-label="Password requirements">{requirements.map(r=><li key={r.label} className={r.met ? 'met' : ''}>{r.met ? <Check size={14} aria-hidden="true"/> : <Circle size={12} aria-hidden="true"/>}{r.label}</li>)}</ul>{confirmation && <p className={'password-match ' + (password === confirmation ? 'matched' : 'mismatch')} role="status">{password === confirmation ? <Check size={14}/> : <CircleAlert size={14}/>} {password === confirmation ? 'Passwords match' : 'Passwords do not match yet'}</p>}</>}</div>}{signup && <><label className="check"><input type="checkbox" aria-invalid={Boolean(errors.terms)} aria-describedby={errors.terms ? 'terms-error' : undefined} {...register('terms')}/>I agree to the <Link href="/terms">Terms of Use and Privacy Policy</Link></label>{errors.terms && <small id="terms-error" role="alert">{errors.terms.message}</small>}</>}{mode === 'login' && <div className="between"><label className="check"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}/>Remember me</label><Link href="/forgot-password">Forgot password?</Link></div>}<button className="primary" disabled={!configured || busy || sent || (reset && (!recoveryAllowed || !resetValid))}>{busy && <LoaderCircle className="spinner" size={18}/>}{busy ? (forgot ? 'Sending recovery link...' : reset ? 'Updating password...' : 'Please wait...') : signup ? 'Create account' : forgot ? 'Send reset link' : reset ? 'Reset password' : 'Sign in to workspace'}{!busy && <ArrowRight className="submit-arrow" size={18} aria-hidden="true"/>}</button></fieldset></form>{(signup || mode === 'login') && <><div className="divider" role="separator"><span>{signup ? 'or sign up with' : 'or'}</span></div><button className="google" disabled={!configured || busy} onClick={google}><GoogleIcon />{busy && <LoaderCircle className="spinner" size={16} aria-hidden="true"/>}{signup ? 'Sign up' : 'Continue'} with Google</button></>}</>}{message && <p ref={errorRef} tabIndex={-1} role={loginFailed || ((forgot || reset) && !sent) ? 'alert' : 'status'} className={'notice' + (forgot || reset ? (sent ? ' recovery-success' : ' recovery-error') : '')}>{(forgot || reset) && (sent ? <CircleCheck size={19} aria-hidden="true"/> : <CircleAlert size={19} aria-hidden="true"/>)}{message}{loginFailed && message.startsWith('Please verify') && <> <Link href="/verify-email">Resend verification email</Link></>}</p>}<p className="muted">{mode === 'login' ? <>Don&apos;t have an account? <Link className="request-access" href="/register">Request access <ArrowUpRight size={14} aria-hidden="true"/></Link></> : signup ? <>Already have an account? <Link href="/login">Sign in</Link></> : <Link href="/login" className="back-to-login">{(forgot || reset) && <ArrowLeft size={14} aria-hidden="true"/>}Back to login</Link>}</p>{supportEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail) && <p className="support-help">Need help? <a href={'mailto:' + encodeURIComponent(supportEmail)}>Contact your administrator</a></p>}<footer><ShieldCheck size={13} aria-hidden="true"/> HR Nepal · Authorized personnel only</footer></motion.div>;

}

