
"use client";

import Link from "next/link";

export default function AboutPage() {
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
              className="text-sm font-medium text-gray-500 transition hover:text-gray-900"
            >
              Home
            </Link>

            <Link
              href="/about"
              className="text-sm font-medium text-gray-900"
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
        <div className="mx-auto max-w-7xl px-6 py-20 text-center md:py-28">

          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">
            About Brew & Bean
          </p>

          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-bold tracking-tight text-gray-900 md:text-6xl">
            Coffee made for good moments.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-600">
            We started with a simple idea: great coffee should bring
            people together, create memorable moments, and make
            ordinary days a little better.
          </p>

        </div>
      </section>

      {/* ================================
          OUR STORY
          ================================= */}

      <section className="px-6 py-20 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-2 md:items-center">

          <div className="flex min-h-[420px] items-center justify-center rounded-3xl bg-gray-100">
            <div className="text-center">
              <div className="text-8xl">
                ☕
              </div>

              <p className="mt-5 text-sm font-medium text-gray-500">
                Brewed with passion.
              </p>
            </div>
          </div>

          <div>

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">
              Our Story
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
              From a simple cup to a community.
            </h2>

            <div className="mt-6 space-y-4 text-gray-600">

              <p className="leading-7">
                Brew & Bean was created around a love for good coffee
                and the people who enjoy it. We wanted to create a
                place where everyone could slow down, grab a cup, and
                feel at home.
              </p>

              <p className="leading-7">
                From the beans we select to the way every drink is
                prepared, we care about the small details that turn a
                regular coffee into something special.
              </p>

              <p className="leading-7">
                Whether you are meeting friends, working on a project,
                starting your morning, or simply taking a break,
                Brew & Bean is here for you.
              </p>

            </div>

          </div>

        </div>
      </section>

      {/* ================================
          VALUES
          ================================= */}

      <section className="bg-gray-50 px-6 py-20 md:py-24">
        <div className="mx-auto max-w-7xl">

          <div className="text-center">

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">
              What matters to us
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
              Our values
            </h2>

            <p className="mx-auto mt-4 max-w-2xl leading-7 text-gray-600">
              Everything we do comes back to three simple principles.
            </p>

          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">

            {/* QUALITY */}

            <div className="rounded-2xl bg-white p-8 shadow-sm">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-2xl">
                🌱
              </div>

              <h3 className="mt-6 text-xl font-semibold text-gray-900">
                Quality
              </h3>

              <p className="mt-3 leading-7 text-gray-600">
                We believe great coffee starts with great ingredients.
                We pay attention to every step from bean to cup.
              </p>

            </div>

            {/* COMMUNITY */}

            <div className="rounded-2xl bg-white p-8 shadow-sm">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-2xl">
                🤝
              </div>

              <h3 className="mt-6 text-xl font-semibold text-gray-900">
                Community
              </h3>

              <p className="mt-3 leading-7 text-gray-600">
                A coffee shop is more than a place to buy coffee.
                It is a place where people connect and share moments.
              </p>

            </div>

            {/* CARE */}

            <div className="rounded-2xl bg-white p-8 shadow-sm">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-2xl">
                ❤️
              </div>

              <h3 className="mt-6 text-xl font-semibold text-gray-900">
                Care
              </h3>

              <p className="mt-3 leading-7 text-gray-600">
                From our customers to our team, we believe good
                experiences come from genuinely caring about people.
              </p>

            </div>

          </div>

        </div>
      </section>

      {/* ================================
          EXPERIENCE
          ================================= */}

      <section className="px-6 py-20 md:py-24">
        <div className="mx-auto max-w-4xl text-center">

          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">
            The Brew & Bean experience
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
            Come for the coffee.
            <br />
            Stay for the moment.
          </h2>

          <p className="mx-auto mt-6 max-w-2xl leading-7 text-gray-600">
            We want every visit to feel comfortable, welcoming and
            worth remembering. Whether you are here for five minutes
            or spending the entire afternoon with us, there is always
            a place for you.
          </p>

        </div>
      </section>

      {/* ================================
          CTA
          ================================= */}

      <section className="px-6 pb-20 md:pb-24">
        <div className="mx-auto max-w-4xl rounded-3xl bg-gray-900 px-8 py-16 text-center text-white md:px-16">

          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Ready for your next coffee?
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-gray-300">
            Create your account and become part of the Brew & Bean
            community.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">

            <Link
              href="/register"
              className="rounded-lg bg-white px-6 py-3 font-medium text-gray-900 transition hover:bg-gray-100"
            >
              Create an Account
            </Link>

            <Link
              href="/"
              className="rounded-lg border border-gray-700 px-6 py-3 font-medium text-white transition hover:bg-gray-800"
            >
              Back Home
            </Link>

          </div>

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
              href="/"
              className="transition hover:text-gray-900"
            >
              Home
            </Link>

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
