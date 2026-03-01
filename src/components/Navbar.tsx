import { Phone, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Navbar = () => {
  return (
    <nav className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary">
            <span className="font-serif text-lg font-bold text-primary-foreground">V</span>
          </div>
          <div>
            <span className="font-serif text-lg font-semibold text-foreground">Vaikunta Mahaprasthanam</span>
            <p className="text-xs text-muted-foreground">Cremation Services</p>
          </div>
        </Link>
        <div className="flex items-center gap-3">
          <a href="tel:1800-XXX-XXXX" className="hidden items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground sm:flex">
            <Phone className="h-4 w-4" />
            24/7 Support
          </a>
          <Link to="/booking">
            <Button size="sm" className="gap-1.5">
              Begin Booking <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
