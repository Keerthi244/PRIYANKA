import { Link, useNavigate } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Search, Briefcase, BookOpen, Users, Lightbulb, Heart, Brain } from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import professionalWoman from "@/assets/professional-woman.jpg";

/* -------------------- CAREER MODULE COMPONENT -------------------- */
interface CareerModuleProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  gradient: string;
  href: string;
  delay: number;
}

function CareerModule({ icon, title, description, gradient, href, delay }: CareerModuleProps) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.6 }}
      whileHover={{ y: -8 }}
      className="relative group"
    >
      <div className={`absolute inset-0 bg-gradient-to-r ${gradient} rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
      <div className="relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 h-full flex flex-col">
        {/* Icon */}
        <div className={`inline-flex w-16 h-16 rounded-xl bg-gradient-to-r ${gradient} text-white items-center justify-center mb-6`}>
          {icon}
        </div>

        {/* Content */}
        <h3 className="text-2xl font-bold text-gray-900 mb-3 font-heading">{title}</h3>
        <p className="text-gray-600 mb-6 flex-1">{description}</p>

        {/* Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(href)}
          className={`w-full bg-gradient-to-r ${gradient} text-white font-semibold py-3 rounded-xl hover:shadow-lg transition-all duration-300`}
        >
          Get Started
        </motion.button>
      </div>
    </motion.div>
  );
}

export default function CareersPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

     

        {/* ===== HERO SECTION ===== */}
        <section className="gradient-hero text-primary-foreground py-20 overflow-hidden">
          <div className="container flex flex-col lg:flex-row items-center justify-between gap-12">


            <div className="max-w-2xl text-center lg:text-left">
              <motion.h1
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="font-heading text-5xl md:text-4xl lg:text-5xl font-bold mb-8"
              >
                SuperChange{" "}
                <span className="inline-block overflow-hidden align-bottom">
                  <motion.span
                    initial={{ width: 0 }}
                    whileInView={{ width: "100%" }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.8, ease: "easeInOut" }}
                    className="inline-block whitespace-nowrap border-r-4 border-white pr-2"
                  >
                    Your TechFuture with Shiksha Nex
                  </motion.span>
                </span>
              </motion.h1>

              <motion.p
  initial={{ opacity: 0, y: 20 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true }}
  transition={{ delay: 0.4 }}
  className="text-xl md:text-2xl font-semibold mb-8"
>

<span className="text-[#2DD4BF]">
  Explore opportunities across IT, HR, Digital Marketing, Graphic Design & Nursing.

</span>



</motion.p>


        <div className="relative max-w-xl mx-auto lg:mx-0">
  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
 <div className="relative max-w-xl mx-auto lg:mx-0">
  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
  <Input
    placeholder="Search careers..."
    className="pl-12 h-14 text-lg bg-[#F9FAFB] 
               border-2 border-black
               text-gray-900
               placeholder:text-gray-400
               focus:border-black
               focus:ring-0
               outline-none"
  />
</div>

</div>


            </div>


            <motion.div
              initial={{ opacity: 0, x: 120 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="hidden lg:block"
            >
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-primary/30 blur-3xl"></div>
                <img
                  src={professionalWoman}
                  alt="Professional"
                  className="relative w-[420px] aspect-square object-cover rounded-full shadow-2xl border-4 border-white"
                />
              </div>
            </motion.div>
          </div>
        </section>

      <main className="py-20">
        {/* ===== CAREER MODULES SECTION ===== */}
        <section className="container max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold font-heading text-gray-900 mb-4">
              Career Opportunities at <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">ShikshaNext</span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Explore diverse career paths and find the perfect opportunity for your growth
            </p>
          </motion.div>

          {/* Career Modules Grid */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {/* Module 1: Job Portal */}
            <CareerModule
              icon={<Briefcase className="w-12 h-12" />}
              title="Shiksha Job Portal"
              description="Explore thousands of job opportunities across IT, HR, Marketing, Design, and Nursing domains. Connect with top employers and advance your career."
              gradient="from-blue-600 to-cyan-600"
              href="/jobs"
              delay={0}
            />

            {/* Module 2: Internship Portal */}
            <CareerModule
              icon={<BookOpen className="w-12 h-12" />}
              title="Shiksha Internship Portal"
              description="Discover internship opportunities to gain practical experience, build your portfolio, and launch your professional journey with industry leaders."
              gradient="from-purple-600 to-pink-600"
              href="/internships"
              delay={0.1}
            />

            {/* Module 3: Tech Partners */}
            <CareerModule
              icon={<Users className="w-12 h-12" />}
              title="Shiksha Tech Partners"
              description="Collaborate with our network of leading technology companies and strategic partners to explore exclusive opportunities and partnerships."
              gradient="from-orange-600 to-red-600"
              href="/careers"
              delay={0.2}
            />

            {/* Module 4: Career Guide */}
            <CareerModule
              icon={<Lightbulb className="w-12 h-12" />}
              title="Shiksha Career Guide"
              description="Get expert guidance on career planning, resume building, interview preparation, and professional development from industry mentors."
              gradient="from-green-600 to-emerald-600"
              href="/careers"
              delay={0.3}
            />

            {/* Module 5: Health Connect */}
            <CareerModule
              icon={<Heart className="w-12 h-12" />}
              title="Shiksha Health Connect"
              description="Explore healthcare and nursing career opportunities with leading hospitals, clinics, and healthcare institutions nationwide."
              gradient="from-rose-600 to-pink-600"
              href="/careers"
              delay={0.4}
            />

            {/* Module 6: AI Lab */}
            <CareerModule
              icon={<Brain className="w-12 h-12" />}
              title="Shiksha AI Lab"
              description="Dive into artificial intelligence and machine learning careers. Work on cutting-edge projects with innovative tech companies."
              gradient="from-indigo-600 to-purple-600"
              href="/careers"
              delay={0.5}
            />
          </motion.div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
