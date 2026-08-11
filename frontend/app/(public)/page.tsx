
"use client";

import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white text-gray-900">

      {/* ================================
          NAVBAR
          ================================= */}

      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link
            href="/"
            className="text-2xl font-bold tracking-tight text-gray-900"
          >
            Brew & Bean
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <Link
              href="/"
              className="text-sm font-medium text-gray-900"
            >
              Home
            </Link>

            <Link
              href="/about"
              className="text-sm font-medium text-gray-500 transition hover:text-gray-900"
            >
              About Us
            </Link>

            <Link
              href="/login"
              className="text-sm font-medium text-gray-500 transition hover:text-gray-900"
            >
              Login
            </Link>

            <Link
              href="/register"
              className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800"
            >
              Register
            </Link>
          </nav>

        </div>
      </header>

      {/* ================================
          HERO
          ================================= */}

      <section className="bg-gray-50">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">

          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">
              Freshly brewed every day
            </p>

            <h1 className="max-w-xl text-5xl font-bold leading-tight tracking-tight text-gray-900 md:text-6xl">
              Good coffee.
              <br />
              Good moments.
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-gray-600">
              From carefully selected beans to perfectly crafted cups,
              we make every coffee experience worth remembering.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/register"
                className="rounded-lg bg-gray-900 px-6 py-3 font-medium text-white transition hover:bg-gray-800"
              >
                Get Started
              </Link>

              <Link
                href="/about"
                className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Learn More
              </Link>
            </div>
          </div>

          <div className="flex min-h-[420px] items-center justify-center rounded-3xl bg-gray-200">
            <div className="text-center">
              <div className="text-7xl">☕</div>

              <p className="mt-4 text-sm font-medium text-gray-500">
                Your coffee, your moment.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* ================================
          FEATURED COFFEE
          ================================= */}

      <section className="px-6 py-20 md:py-24">
        <div className="mx-auto max-w-7xl">

          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">
              Our favorites
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
              Crafted for coffee lovers
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-gray-600">
              Discover some of the drinks our customers keep coming back for.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex h-48 items-center justify-center rounded-xl bg-gray-100">
                <span className="text-6xl">☕</span>
              </div>

              <h3 className="mt-6 text-xl font-semibold">
                Classic Cappuccino
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Rich espresso combined with silky steamed milk and
                a delicate layer of foam.
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex h-48 items-center justify-center rounded-xl bg-gray-100">
                <span className="text-6xl">🥤</span>
              </div>

              <h3 className="mt-6 text-xl font-semibold">
                Iced Latte
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Smooth espresso, chilled milk and ice for a refreshing
                coffee break.
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex h-48 items-center justify-center rounded-xl bg-gray-100">
                <span className="text-6xl">🍵</span>
              </div>

              <h3 className="mt-6 text-xl font-semibold">
                Signature Mocha
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Espresso, chocolate and steamed milk finished with
                our signature touch.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ================================
          WHY US
          ================================= */}

      <section className="bg-gray-50 px-6 py-20 md:py-24">
        <div className="mx-auto max-w-7xl">

          <div className="grid gap-12 md:grid-cols-2 md:items-center">

            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">
                Why Brew & Bean
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
                More than just a cup of coffee.
              </h2>

              <p className="mt-5 max-w-xl leading-7 text-gray-600">
                We believe coffee is about more than caffeine. It is
                about conversations, creativity, comfort and taking a
                moment for yourself.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <div className="text-3xl">🌱</div>

                <h3 className="mt-4 font-semibold">
                  Quality Beans
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Carefully selected beans for consistently great coffee.
                </p>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <div className="text-3xl">👨‍🍳</div>

                <h3 className="mt-4 font-semibold">
                  Crafted With Care
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Every drink is prepared with attention to detail.
                </p>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <div className="text-3xl">🏠</div>

                <h3 className="mt-4 font-semibold">
                  Comfortable Space
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  A welcoming place to work, meet or simply relax.
                </p>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <div className="text-3xl">❤️</div>

                <h3 className="mt-4 font-semibold">
                  Made For You
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Your coffee preferences are always part of the experience.
                </p>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* ================================
          CTA
          ================================= */}

      <section className="px-6 py-20 md:py-24">
        <div className="mx-auto max-w-4xl rounded-3xl bg-gray-900 px-8 py-16 text-center text-white md:px-16">

          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Your next favorite coffee is waiting.
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-gray-300">
            Create your account and become part of the Brew & Bean
            community.
          </p>

          <Link
            href="/register"
            className="mt-8 inline-block rounded-lg bg-white px-6 py-3 font-medium text-gray-900 transition hover:bg-gray-100"
          >
            Create an Account
          </Link>

        </div>
      </section>

      {/* ================================
          FOOTER
          ================================= */}

      <footer className="border-t border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <p className="font-semibold text-gray-900">
              Brew & Bean
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Good coffee. Good moments.
            </p>
          </div>

          <div className="flex gap-6 text-sm text-gray-500">
            <Link
              href="/about"
              className="transition hover:text-gray-900"
            >
              About
            </Link>

            <Link
              href="/login"
              className="transition hover:text-gray-900"
            >
              Login
            </Link>

            <Link
              href="/register"
              className="transition hover:text-gray-900"
            >
              Register
            </Link>
          </div>

        </div>
      </footer>

    </main>
  );
}
