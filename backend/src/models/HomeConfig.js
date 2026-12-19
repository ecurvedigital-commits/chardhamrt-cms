import mongoose from 'mongoose';

const homeConfigSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'default',
      unique: true,
    },
    hero: {
      eyebrow: { type: String, default: 'Trusted Since Years • Haridwar' },
      heading: { type: String, default: 'Sacred Char Dham Yatra 2026' },
      subheading: {
        type: String,
        default:
          'Experience divine blessings with comfortable stays, reliable transport, and dedicated Yatra support from Haridwar & Delhi.',
      },
      ctas: [
        {
          label: { type: String, required: true },
          link: { type: String, required: true },
          variant: { type: String, default: 'primary' },
        },
      ],
      videos: [
        {
          title: { type: String, default: '' },
          videoUrl: { type: String, required: true },
          posterUrl: { type: String, default: '' },
          order: { type: Number, default: 0 },
          isActive: { type: Boolean, default: true },
        },
      ],
      mobileVideos: [
        {
          title: { type: String, default: '' },
          videoUrl: { type: String, required: true },
          posterUrl: { type: String, default: '' },
          order: { type: Number, default: 0 },
          isActive: { type: Boolean, default: true },
        },
      ],
      quickLinks: [
        {
          label: { type: String, required: true },
          link: { type: String, required: true },
          icon: { type: String, default: '' },
        },
      ],
    },
    heroSlider: {
      eyebrow: { type: String, default: 'Sacred Destinations' },
      heading: { type: String, default: 'Your Perfect Char Dham Yatra' },
      subheading: {
        type: String,
        default: 'Explore the four holy abodes of Uttarakhand with curated itineraries.',
      },
      slides: [
        {
          image: { type: String, required: true },
          title: { type: String, required: true },
          number: { type: String, default: '01' },
          isActive: { type: Boolean, default: true },
        },
      ],
    },
    packagesSection: {
      eyebrow: { type: String, default: 'Popular Packages' },
      heading: { type: String, default: 'Curated Yatra Packages' },
      subheading: {
        type: String,
        default: 'Handpicked itineraries designed for comfort, devotion, and peace of mind.',
      },
      filterTabs: { type: [String], default: [] },
      viewAllLink: { type: String, default: '#packages' },
      gridEyebrow: { type: String, default: 'Season 2026' },
      gridHeading: { type: String, default: '2026 Yatra Packages' },
      gridSubheading: {
        type: String,
        default: 'Book early for confirmed hotels, helicopter slots, and VIP darshan assistance.',
      },
    },
    trustSection: {
      eyebrow: { type: String, default: 'Why Choose Us' },
      heading: { type: String, default: 'Travel With Confidence' },
      paragraph: {
        type: String,
        default:
          'Raghuvanshi Travels has guided thousands of pilgrims across Uttarakhand with transparent pricing, verified hotels, and 24/7 on-ground assistance.',
      },
      checklistPoints: { type: [String], default: [] },
      ctaLabel: { type: String, default: 'Plan Your Yatra' },
      ctaLink: { type: String, default: '#enquiry' },
      responsibilityText: {
        type: String,
        default: 'Your Journey, Our Responsibility',
      },
      stats: [
        {
          value: { type: String, required: true },
          label: { type: String, required: true },
          icon: { type: String, default: 'star' },
        },
      ],
    },
    storySection: {
      heading: { type: String, default: 'Our Story For Chardham' },
      subheading: {
        type: String,
        default: 'Moments of faith, serene landscapes, and memorable pilgrim journeys.',
      },
      filterTabs: {
        type: [String],
        default: ['All', 'Char Dham', 'Do Dham', 'Kedarnath', 'Badrinath', 'Gangotri', 'Yamunotri'],
      },
    },
    associatedSection: {
      eyebrow: { type: String, default: 'Our Network' },
      heading: { type: String, default: 'Associated With' },
      subheading: {
        type: String,
        default: 'Recognized partnerships ensuring seamless pilgrimage logistics.',
      },
      bottomTagline: {
        type: String,
        default: 'Authorized & Trusted Travel Partner in Uttarakhand',
      },
    },
    certificationsSection: {
      eyebrow: { type: String, default: 'Credentials' },
      heading: { type: String, default: 'Certifications & Registrations' },
      subheading: {
        type: String,
        default: 'Registered and compliant with Uttarakhand tourism & transport authorities.',
      },
      bottomTagline: {
        type: String,
        default: '100% Verified & Government Registered Tour Operator',
      },
    },
    faqSection: {
      eyebrow: { type: String, default: 'Need Help?' },
      heading: { type: String, default: 'Frequently Asked Questions' },
      intro: {
        type: String,
        default: 'Find answers to common questions about registration, helicopter booking, stays, and travel.',
      },
      emptyStateMessage: {
        type: String,
        default: 'No questions found in this category.',
      },
      categories: {
        type: [String],
        default: ['General', 'Travel', 'Helicopter', 'Stay & Food', 'Registration'],
      },
    },
    testimonialsSection: {
      eyebrow: { type: String, default: 'Pilgrim Reviews' },
      heading: { type: String, default: 'Experiences That Speak For Us' },
      subheading: {
        type: String,
        default: 'Hear from families and devotees who travelled with Raghuvanshi Travels.',
      },
      ratingSummary: {
        overall: { type: Number, default: 4.9 },
        totalReviews: { type: Number, default: 320 },
        source: { type: String, default: 'Google Reviews' },
        stars: {
          five: { type: Number, default: 88 },
          four: { type: Number, default: 9 },
          three: { type: Number, default: 2 },
          two: { type: Number, default: 1 },
          one: { type: Number, default: 0 },
        },
      },
      badgePoints: { type: [String], default: [] },
    },
    sacredFooter: {
      shloka: {
        type: String,
        default: 'गंगे च यमुने चैव गोदावरि सरस्वति । नर्मदे सिन्धु कावेरि जलेऽस्मिन् सन्निधिं कुरु ॥',
      },
      heading: { type: String, default: 'The Sacred Journey' },
      description: {
        type: String,
        default:
          'Embark on a spiritually enriching pilgrimage across Yamunotri, Gangotri, Kedarnath, and Badrinath with Haridwar’s trusted travel specialists.',
      },
      dhams: [
        {
          name: { type: String, required: true },
          tagline: { type: String, default: '' },
          link: { type: String, default: '#' },
        },
      ],
      services: [
        {
          label: { type: String, required: true },
          link: { type: String, default: '#' },
        },
      ],
      usefulLinks: [
        {
          label: { type: String, required: true },
          link: { type: String, default: '#' },
        },
      ],
    },
    enquiryForm: {
      packageOptions: { type: [String], default: [] },
      travellerOptions: { type: [String], default: [] },
      pickupLocations: { type: [String], default: [] },
    },
  },
  { timestamps: true }
);

export default mongoose.model('HomeConfig', homeConfigSchema);
