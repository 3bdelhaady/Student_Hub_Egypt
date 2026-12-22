'use client';
import { createAuthClient } from 'better-auth/react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  readPendingVerification,
  type PendingVerification,
} from '@/modules/identity/pending-verification';
const client = createAuthClient();
export function EmailSecurityForm({
  mode,
  token,
  error,
}: {
  mode: 'verify' | 'forgot' | 'reset';
  token?: string;
  error?: string;
}) {
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(''),
    [failed, setFailed] = useState(''),
    [pending, setPending] = useState<PendingVerification | null>(null);
  useEffect(() => {
    if (mode === 'verify') setPending(readPendingVerification());
  }, [mode]);
  const registered = mode === 'verify' && pending ? pending : null;
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setFailed('');
    const data = new FormData(e.currentTarget);
    try {
      if (mode === 'reset') {
        if (!token || data.get('password') !== data.get('confirmation')) {
          setFailed('راجع تطابق كلمتي المرور وصلاحية الرابط.');
          return;
        }
        const result = await client.resetPassword({
          token,
          newPassword: String(data.get('password')),
        });
        if (result.error) setFailed('انتهت صلاحية الرابط أو تعذر الحفظ. اطلب رابطًا جديدًا.');
        else setMessage('تم تغيير كلمة المرور وتسجيل خروج الجلسات السابقة. يمكنك تسجيل الدخول.');
      } else if (mode === 'verify') {
        const email = registered ? registered.email : String(data.get('email') || '');
        if (!email) {
          setFailed('اكتب البريد الإلكتروني.');
          return;
        }
        await client.sendVerificationEmail({
          email,
          callbackURL: registered ? registered.callbackURL : '/registration',
        });
        setMessage(
          registered
            ? `أرسلنا رابط تأكيد جديد إلى ${email}. راجع البريد الوارد والرسائل غير المرغوب فيها.`
            : 'إذا كان البريد مسجلًا ومؤهلًا، ستصلك رسالة. راجع البريد الوارد والرسائل غير المرغوب فيها.',
        );
      } else {
        const email = String(data.get('email') || '');
        await client.requestPasswordReset({ email, redirectTo: '/reset-password' });
        setMessage(
          'إذا كان البريد مسجلًا ومؤهلًا، ستصلك رسالة. راجع البريد الوارد والرسائل غير المرغوب فيها.',
        );
      }
    } catch {
      setFailed('تعذر الاتصال بالخدمة، حاول مرة أخرى.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {mode === 'verify' && (
        <p>
          {registered ? (
            <>
              أرسلنا رابط التأكيد إلى <span dir="ltr">{registered.email}</span>، وهو البريد الذي
              سجّلت به. افتح الرابط من بريدك ثم سجّل الدخول لاستكمال طلب عضويتك، أو اطلب رابطًا جديدًا
              من هنا دون كتابة البريد مرة أخرى.
            </>
          ) : (
            'افتح رابط التأكيد الذي يصلك على بريدك، ثم سجّل الدخول لاستكمال طلب عضويتك. يمكنك طلب رابط آخر أدناه.'
          )}
        </p>
      )}
      <form className="form-stack" onSubmit={submit}>
        {mode === 'reset' ? (
          <>
            <label>
              كلمة المرور الجديدة
              <input
                name="password"
                type="password"
                minLength={12}
                maxLength={128}
                autoComplete="new-password"
                required
              />
            </label>
            <label>
              تأكيد كلمة المرور
              <input
                name="confirmation"
                type="password"
                minLength={12}
                maxLength={128}
                autoComplete="new-password"
                required
              />
            </label>
          </>
        ) : registered ? null : (
          <label>
            البريد الإلكتروني
            <input
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              dir="ltr"
            />
          </label>
        )}
        {(failed || error) && (
          <p role="alert" className="form-error">
            {failed || 'الرابط غير صالح أو انتهت صلاحيته.'}
          </p>
        )}
        {message && <p role="status">{message}</p>}
        <button
          className="button primary"
          disabled={busy || (mode === 'reset' && (!token || !!message))}
        >
          {busy
            ? 'لحظة واحدة…'
            : mode === 'reset'
              ? 'حفظ كلمة المرور'
              : registered
                ? 'إعادة إرسال رابط التأكيد'
                : 'إرسال الرابط'}
        </button>
      </form>
      <p>
        <Link href="/login">تسجيل الدخول</Link> ·{' '}
        <Link href="/forgot-password">طلب رابط استرجاع جديد</Link>
      </p>
    </>
  );
}
