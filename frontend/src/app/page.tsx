import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-8 text-center">
      <main className="max-w-3xl">
        <h1 className="text-5xl md:text-7xl font-extrabold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
          Study From Yourself
        </h1>
        <p className="text-xl md:text-2xl text-gray-300 mb-10">
          Turn your handwritten notes into personalized video lectures using your own voice and avatar.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/register"
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-full text-lg transition duration-200 shadow-lg hover:shadow-purple-500/50"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-8 rounded-full text-lg transition duration-200 border border-gray-600"
          >
            Login
          </Link>
        </div>
      </main>

      <footer className="mt-20 text-gray-500 text-sm">
        &copy; {new Date().getFullYear()} Study From Yourself. All rights reserved.
      </footer>
    </div>
  );
}
