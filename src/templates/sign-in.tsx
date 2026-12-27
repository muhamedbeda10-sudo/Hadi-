import { type ReactNode, useState } from "react";
import { Button } from "../core/button";
import { Field, TextInput } from "../core/field";
import { Notice } from "../core/show";
import { useHadi } from "../foundation/provider";

/** The way into an application: the name of it, one short form, and what is wrong in words that do not tell a stranger which half was right. */
export function SignInPage({
  brand,
  title,
  sub,
  onSignIn,
  busy,
  error,
  nameLabel,
  forgot,
  other,
  foot,
}: {
  brand?: ReactNode;
  title: string;
  sub?: ReactNode;
  onSignIn: (name: string, password: string) => void;
  busy?: boolean;
  /** Why it did not open: "The name or the password is wrong". */
  error?: ReactNode;
  /** Default: "User name". */ nameLabel?: string;
  /** A link for a forgotten password. */ forgot?: ReactNode;
  /** Another way in, such as the company's account. */ other?: ReactNode;
  foot?: ReactNode;
}) {
  const { t } = useHadi();
  const [name, setName] = useState(""),
    [word, setWord] = useState(""),
    [shown, setShown] = useState(false),
    [tried, setTried] = useState(false);
  return (
    <main className="hd-signin">
      <div className="hd-signin-box">
        {brand}
        <div>
          <h1>{title}</h1>
          {sub && <p className="hd-soft">{sub}</p>}
        </div>
        {error && !busy && <Notice tone="danger">{error}</Notice>}
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (name.trim() && word && !busy) onSignIn(name.trim(), word);
          }}
        >
          <Field label={nameLabel ?? t.userName} error={tried && !name.trim() ? t.required : undefined}>
            <TextInput
              dir="auto"
              autoComplete="username"
              autoCapitalize="none"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <div className="hd-signin-word">
            <Field label={t.password} error={tried && !word ? t.required : undefined}>
              <TextInput
                dir="ltr"
                type={shown ? "text" : "password"}
                autoComplete="current-password"
                value={word}
                onChange={(e) => setWord(e.target.value)}
              />
            </Field>
            <Button variant="quiet" aria-pressed={shown} onClick={() => setShown(!shown)}>
              {shown ? t.hidePassword : t.showPassword}
            </Button>
          </div>
          <Button type="submit" variant="main" busy={busy}>
            {t.signIn}
          </Button>
          {forgot}
        </form>
        {other && (
          <>
            <p className="hd-signin-or">{t.or}</p>
            {other}
          </>
        )}
        {foot && <div className="hd-note">{foot}</div>}
      </div>
    </main>
  );
}
