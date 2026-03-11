import { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MobileBottomNav from '../components/MobileBottomNav';
import { Badge } from '../components/ui/badge';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Award, Users, MapPin, Clock, ShieldCheck, Heart, Target, Eye, Navigation, Phone, Mail, X } from 'lucide-react';
import MedhelmLogo from '../assets/medhelm-logo.svg';
import { useNavigate } from 'react-router-dom';

const About = () => {
  const navigate = useNavigate();
  const [isMapOpen, setIsMapOpen] = useState(false);
  const values = [
    { icon: Heart, title: 'Patient Care', description: 'Focused on improving patient outcomes.' },
    { icon: ShieldCheck, title: 'Quality First', description: 'Highest standards in product quality.' },
    { icon: Users, title: 'Trusted Partners', description: 'Building lasting healthcare relationships.' },
    { icon: Target, title: 'Innovation', description: 'Seeking solutions for healthcare needs.' },
  ];
  const stats = [
    { icon: Award, value: '2+', label: 'Years' },
    { icon: Users, value: '10+', label: 'Partners' },
    { icon: MapPin, value: '45+', label: 'Counties' },
    { icon: Clock, value: '24/7', label: 'Support' },
  ];
  const milestones = [
    { year: '24', event: 'Founded in Kiambu' },
    { year: '24', event: 'Expanded to Nairobi' },
    { year: '24', event: '10+ healthcare clients' },
    { year: '24', event: '24/7 emergency service' },
    { year: '24', event: 'ISO certified' },
    { year: '25', event: 'Online platform launched' },
  ];

  return (
    <div className="min-h-screen">
      <Header />
      <section className="bg-gradient-to-b from-primary to-blue-500 py-20 text-white text-center relative">
        <div className="container mx-auto flex flex-col items-center justify-center">
          <img src={MedhelmLogo} alt="Medhelm Supplies Logo" className="h-12 mb-4 mx-auto" />
          <span className="inline-block bg-white/20 text-white px-6 py-2 rounded-full font-medium mb-6 text-base tracking-wide">About Medhelm</span>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 drop-shadow-lg">Trusted Medical Partner</h1>
          <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto">
            Since 2024, serving Kenya with quality medical supplies.
          </p>
        </div>
      </section>
      <section className="bg-[#f6faff] py-16">
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-4 text-foreground">Our Story</h2>
            <p className="text-muted-foreground mb-4 max-w-xl">
              Started in Nairobi. Now trusted across Kenya for fast, quality medical supplies.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6">
            {stats.map((stat, idx) => (
              <Card key={idx} className="text-center shadow-md border border-blue-100 bg-white">
                <CardContent className="p-6 flex flex-col items-center">
                  <stat.icon className="h-8 w-8 text-primary mb-2" />
                  <h3 className="text-2xl font-bold text-primary">{stat.value}</h3>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      <section className="py-16">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
          <Card className="bg-[#f6faff] border border-blue-100 shadow-none hover:shadow-md transition-shadow">
            <CardContent className="p-6 md:p-8 flex flex-col items-center text-center">
              <Target className="h-8 w-8 md:h-10 md:w-10 text-primary mb-3 md:mb-4" />
              <h3 className="text-xl md:text-2xl font-bold mb-2">Our Mission</h3>
              <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                Reliable medical supplies for Kenya's healthcare providers.
              </p>
            </CardContent>
          </Card>
          <Card className="bg-[#f6faff] border border-blue-100 shadow-none hover:shadow-md transition-shadow">
            <CardContent className="p-6 md:p-8 flex flex-col items-center text-center">
              <Eye className="h-8 w-8 md:h-10 md:w-10 text-primary mb-3 md:mb-4" />
              <h3 className="text-xl md:text-2xl font-bold mb-2">Our Vision</h3>
              <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                Kenya's most trusted medical supply partner.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
      <section className="bg-[#f6faff] py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-foreground text-center mb-2">Our Values</h2>
          <p className="text-muted-foreground text-center mb-8 text-base">Core principles guiding our service to healthcare partners.</p>
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8">
            {values.map((value, idx) => (
              <Card key={idx} className="text-center border border-blue-100 shadow-none bg-white hover:shadow-md transition-shadow duration-300">
                <CardContent className="p-4 md:p-6 lg:p-8 flex flex-col items-center">
                  <value.icon className="h-8 w-8 md:h-10 md:w-10 text-primary mb-2 md:mb-3" />
                  <h3 className="text-sm md:text-base lg:text-lg font-bold mb-1 md:mb-2">{value.title}</h3>
                  <p className="text-xs md:text-sm text-muted-foreground leading-tight">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      <section className="py-16">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-foreground text-center mb-2">Our Journey</h2>
          <p className="text-muted-foreground text-center mb-8 text-base">Key milestones in our healthcare service growth.</p>
          <div className="max-w-2xl mx-auto">
            {milestones.map((milestone, idx) => (
              <div key={idx} className="flex gap-4 mb-8 last:mb-0 items-center">
                <div className="flex flex-col items-center">
                  <div className="bg-primary text-primary-foreground rounded-full w-12 h-12 flex items-center justify-center font-bold text-lg shadow-md">
                    {milestone.year}
                  </div>
                  {idx < milestones.length - 1 && (
                    <div className="w-0.5 bg-blue-200 h-12"></div>
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-muted-foreground text-base">{milestone.event}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Store Location Map Section */}
      <section className="py-16 bg-gradient-to-b from-slate-50 to-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full font-medium mb-4">
              <MapPin className="h-4 w-4" />
              Visit Our Store
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">Find Our Location</h2>
            <p className="text-slate-600 max-w-xl mx-auto">
              Conveniently located in Nairobi CBD. Drop by or order online for fast delivery.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
            {/* Map Container */}
            <div className="md:col-span-2">
              <Card className="overflow-hidden border-0 shadow-xl">
                <div className="relative h-[350px] md:h-[450px] bg-slate-200">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.808237912674!2d36.8219!3d-1.2921!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f10d43952c4e9%3A0x47b5e3a7c7d7d7d7!2sNairobi%20CBD!5e0!3m2!1sen!2ske!4v1699999999999!5m2!1sen!2ske"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Medhelm Supplies Location"
                    className="absolute inset-0"
                  />
                  {/* Overlay gradient for smooth look */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/10 to-transparent pointer-events-none"></div>
                </div>
              </Card>
            </div>

            {/* Address Card */}
            <div className="md:col-span-1">
              <Card className="h-full border-0 shadow-xl bg-white">
                <CardContent className="p-6 md:p-8">
                  <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <Navigation className="h-5 w-5 text-blue-600" />
                    Visit Us
                  </h3>

                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <MapPin className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">Store Address</p>
                        <p className="text-slate-600 text-sm mt-1">
                          Nairobi CBD-Tsavo Road<br />
                          Benjoe House, 2nd Floor<br />
                          Shop C6
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                        <Phone className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">Phone</p>
                        <p className="text-slate-600 text-sm mt-1">
                          +254 746 020 323
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                        <Mail className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">Email</p>
                        <p className="text-slate-600 text-sm mt-1">
                          info@medhelmsupplies.co.ke
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                        <Clock className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">Operating Hours</p>
                        <p className="text-slate-600 text-sm mt-1">
                          Mon - Sat: 8:00 AM - 6:00 PM<br />
                          Sunday: 9:00 AM - 2:00 PM
                        </p>
                      </div>
                    </div>
                  </div>

                  <Button
                    className="w-full mt-8 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl shadow-lg transition-all duration-300"
                    onClick={() => setIsMapOpen(true)}
                  >
                    Get Directions
                    <Navigation className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <MobileBottomNav />
      <div className="lg:hidden h-20"></div>

      {/* Full Screen Map Modal */}
      {isMapOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center animate-in fade-in duration-200">
          <div className="relative w-full h-full max-w-6xl mx-auto bg-white shadow-2xl overflow-hidden">
            {/* Close Button */}
            <button
              onClick={() => setIsMapOpen(false)}
              className="absolute top-4 right-4 z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
            
            {/* Full Screen Map */}
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.808237912674!2d36.8219!3d-1.2921!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f10d43952c4e9%3A0x47b5e3a7c7d7d7d7!2sNairobi%20CBD!5e0!3m2!1sen!2ske!4v1699999999999!5m2!1sen!2ske"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Medhelm Supplies Location"
              className="w-full h-full"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default About;
