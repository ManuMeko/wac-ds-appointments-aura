"use client";

import { asRestaurant } from "@/lib/restaurantCopy";
import {
  FormEvent,
  useEffect,
  useState,
} from "react";

import Link from "next/link";
import {
  useRouter,
} from "next/navigation";

import { Noise } from "@/components/motion/Noise";
import { usePrefersReducedMotion } from "@/components/sequence/useFrameSequence";
import { business } from "@/config/business";
import {
  ApiError,
  apiPost,
} from "@/lib/api";

type BusinessRole =
  | "OWNER"
  | "ADMIN"
  | "STAFF";

type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;

  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;

  userId: number;

  email: string;

  firstName: string | null;
  lastName: string | null;
  fullName: string | null;

  businessId: number;
  businessName: string;

  role: BusinessRole;
};

type StoredBusinessSession = {
  userId: number;

  email: string;

  firstName: string | null;
  lastName: string | null;
  fullName: string | null;

  businessId: number;
  businessName: string;

  role: BusinessRole;

  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
};

const ACCESS_TOKEN_STORAGE_KEY =
  "wacds_access_token";

const REFRESH_TOKEN_STORAGE_KEY =
  "wacds_refresh_token";

const BUSINESS_SESSION_STORAGE_KEY =
  "wacds_business_session";

function normalizeEmail(
  value: string,
): string {
  return value
    .trim()
    .toLowerCase();
}

function persistSession(
  response: LoginResponse,
) {
  window.localStorage.setItem(
    ACCESS_TOKEN_STORAGE_KEY,
    response.accessToken,
  );

  window.localStorage.setItem(
    REFRESH_TOKEN_STORAGE_KEY,
    response.refreshToken,
  );

  const session: StoredBusinessSession = {
    userId:
      response.userId,

    email:
      response.email,

    firstName:
      response.firstName,

    lastName:
      response.lastName,

    fullName:
      response.fullName,

    businessId:
      response.businessId,

    businessName:
      response.businessName,

    role:
      response.role,

    accessTokenExpiresAt:
      response.accessTokenExpiresAt,

    refreshTokenExpiresAt:
      response.refreshTokenExpiresAt,
  };

  window.localStorage.setItem(
    BUSINESS_SESSION_STORAGE_KEY,
    JSON.stringify(
      session,
    ),
  );
}

function removeExistingSession() {
  window.localStorage.removeItem(
    ACCESS_TOKEN_STORAGE_KEY,
  );

  window.localStorage.removeItem(
    REFRESH_TOKEN_STORAGE_KEY,
  );

  window.localStorage.removeItem(
    BUSINESS_SESSION_STORAGE_KEY,
  );
}

function resolveLoginError(
  error: unknown,
): string {
  if (
    error instanceof ApiError
  ) {
    if (
      error.status === 401
    ) {
      return "El email o la contraseña no son correctos.";
    }

    if (
      error.status === 403
    ) {
      return "Tu usuario no tiene acceso al panel de este negocio.";
    }

    if (
      error.status === 400
    ) {
      return error.message
        || "Los datos introducidos no son válidos.";
    }

    if (
      error.status >= 500
    ) {
      return "El servidor ha encontrado un problema. Inténtalo de nuevo.";
    }

    return error.message
      || "No se ha podido iniciar sesión.";
  }

  if (
    error instanceof TypeError
  ) {
    return (
      "No se ha podido conectar con la API. "
      + "Comprueba que el backend esté iniciado."
    );
  }

  return "No se ha podido iniciar sesión.";
}

export default function BusinessLoginPage() {
  const router =
    useRouter();

  const [
    email,
    setEmail,
  ] =
    useState(
      "",
    );

  const [
    password,
    setPassword,
  ] =
    useState(
      "",
    );

  const [
    showPassword,
    setShowPassword,
  ] =
    useState(
      false,
    );

  const [
    submitting,
    setSubmitting,
  ] =
    useState(
      false,
    );

  const [
    error,
    setError,
  ] =
    useState<
      string | null
    >(
      null,
    );

  useEffect(
    () => {
      const existingToken =
        window.localStorage.getItem(
          ACCESS_TOKEN_STORAGE_KEY,
        );

      if (
        existingToken
          ?.trim()
      ) {
        router.replace(
          "/business/appointments",
        );
      }
    },
    [
      router,
    ],
  );

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (
      submitting
    ) {
      return;
    }

    const normalizedEmail =
      normalizeEmail(
        email,
      );

    if (
      !normalizedEmail
    ) {
      setError(
        "Introduce tu email.",
      );

      return;
    }

    if (
      !password
    ) {
      setError(
        "Introduce tu contraseña.",
      );

      return;
    }

    setSubmitting(
      true,
    );

    setError(
      null,
    );

    try {
      removeExistingSession();

      const response =
        await apiPost<LoginResponse>(
          "/api/v1/auth/login",
          {
            email:
              normalizedEmail,

            password,
          },
        );

      if (
        !response.accessToken
          || !response.refreshToken
      ) {
        throw new Error(
          "La respuesta de autenticación no contiene los tokens esperados.",
        );
      }

      persistSession(
        response,
      );

      router.replace(
        "/business/appointments",
      );

      router.refresh();
    } catch (
      loginError
    ) {
      removeExistingSession();

      setError(
        resolveLoginError(
          loginError,
        ),
      );
    } finally {
      setSubmitting(
        false,
      );
    }
  }

  const aura = business.theme === "aura";
  const salvia = business.theme === "salvia";
  const reducedMotion = usePrefersReducedMotion();
  const sequence = business.scrollSequence;
  const poster = sequence
    ? `${sequence.basePath.replace(/\/$/, "")}/frame_0001.${sequence.fileExtension}`
    : business.assets.hero;
  const film = reducedMotion ? undefined : sequence?.video;
  const phrase = aura
    ? business.brand.signature.title
    : `${business.hero.title} ${business.hero.highlightedTitle}`.replace(/\s+/g, " ").trim();

  return (
    <div className={aura || salvia || business.theme === "halden" || business.theme === "grava" || business.theme === "defiendeme" || business.theme === "barra" ? "biz-gate biz-gate-aura" : "biz-gate biz-gate-taller"}>
      <div className="biz-gate-mobile-bg" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={poster} alt="" />
      </div>

      <div className="biz-gate-split">
        <aside className="biz-gate-visual">
          <div aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={poster} alt="" />
            {film ? (
              <video
                className="biz-gate-film"
                src={film}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster={poster}
                tabIndex={-1}
              />
            ) : null}
            <div className="biz-gate-shade" />
            <div className="biz-gate-glow" />
          </div>
          <div className="biz-gate-brand">
            <span className="biz-gate-mark">{business.brand.monogram}</span>
            <p className="biz-gate-kicker">{business.brand.name}</p>
            <p className="biz-gate-phrase">{phrase}</p>
          </div>
        </aside>

        <div className="biz-gate-pane">
          <Link href="/" className="biz-gate-back">
            <span aria-hidden="true">←</span>
            Volver a la web
          </Link>

          <div className="biz-gate-card">
            <Noise id="noise-business-login" />
            <div className="biz-gate-copy">
              <p className="biz-gate-eyebrow">WAC D.S.</p>
              <h1 className="biz-gate-title">Acceso Business</h1>
              <p className="biz-gate-lead">
                {asRestaurant(
                  "Accede al panel privado para gestionar citas, clientes, profesionales y servicios.",
                  "Accede al panel privado para gestionar reservas, comensales y la carta.",
                )}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="biz-gate-form">
              <div>
                <label htmlFor="business-email">Email</label>
                <input
                  id="business-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="tu@email.com"
                  disabled={submitting}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "business-login-error" : undefined}
                />
              </div>

              <div>
                <label htmlFor="business-password">Contraseña</label>
                <div className="biz-gate-password">
                  <input
                    id="business-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Introduce tu contraseña"
                    disabled={submitting}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? "business-login-error" : undefined}
                  />
                  <button
                    type="button"
                    className="biz-gate-toggle"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    onClick={() => setShowPassword((current) => !current)}
                    disabled={submitting}
                  >
                    {showPassword ? "Ocultar" : "Mostrar"}
                  </button>
                </div>
              </div>

              {error ? (
                <div id="business-login-error" role="alert" className="biz-gate-error">
                  <p>No se ha podido iniciar sesión</p>
                  <p>{error}</p>
                </div>
              ) : null}

              <button
                type="submit"
                className="biz-gate-submit"
                disabled={submitting}
                aria-busy={submitting}
              >
                {submitting ? (
                  <>
                    <span className="biz-login-spin" aria-hidden="true" />
                    Accediendo...
                  </>
                ) : (
                  "Entrar al panel"
                )}
              </button>
            </form>

            <p className="biz-gate-private">
              <span>Acceso privado</span>
              Esta área está reservada a usuarios autorizados del negocio.
              OWNER, ADMIN y STAFF acceden únicamente a los datos de su negocio.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}