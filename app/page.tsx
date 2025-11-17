import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center space-y-8">
          <h1 className="text-5xl md:text-7xl font-bold text-gray-900 leading-tight">
            Master the Art of <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              Visual Critique
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto">
            The premier online training ground for visual artists and designers to
            learn and practice constructive critique with powerful annotation tools.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            <Link href="/auth/register">
              <Button size="lg" className="text-lg px-8 py-6">
                Get Started Free
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
          Why CanvasCritique?
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
            <div className="text-4xl mb-4">🎨</div>
            <h3 className="text-xl font-semibold mb-3">Visual Annotation Toolkit</h3>
            <p className="text-gray-600">
              Draw directly on artwork with pen tools, comment pins, and visual guides.
              Show, don't just tell.
            </p>
          </div>
          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
            <div className="text-4xl mb-4">💬</div>
            <h3 className="text-xl font-semibold mb-3">Structured Feedback</h3>
            <p className="text-gray-600">
              Choose from specialized critique prompts for different disciplines -
              illustration, graphic design, UI/UX, and more.
            </p>
          </div>
          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
            <div className="text-4xl mb-4">⭐</div>
            <h3 className="text-xl font-semibold mb-3">Critique the Critique</h3>
            <p className="text-gray-600">
              Get feedback on your feedback. Our unique evaluation system helps you
              improve your critique skills over time.
            </p>
          </div>
        </div>
      </section>

      {/* Target Audience Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
          Perfect For
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            "Art & Design Students",
            "Early-Career Professionals",
            "Freelance Designers",
            "Digital Illustrators",
            "UI/UX Designers",
            "Art Directors & Mentors"
          ].map((audience) => (
            <div key={audience} className="bg-white p-6 rounded-lg border border-gray-200 text-center">
              <p className="font-medium text-gray-800">{audience}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-12 text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Level Up Your Critique Skills?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join the community where feedback quality matters as much as portfolio quality.
          </p>
          <Link href="/auth/register">
            <Button size="lg" variant="outline" className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-6">
              Start Your Journey
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
