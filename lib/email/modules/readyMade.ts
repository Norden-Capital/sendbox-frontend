import { type Email, emailVersion, type Stripe } from "../model"
import { moduleAsEmail } from "../module"
import * as arcane from "./arcane"
import * as barebone from "./barebone"
import {
  type EmailStyle,
  type ReadyMade,
  type ReadyMadeCategory,
  readyMadeCategories,
  type ReadyMadeEmail,
  type ReadyMadeSection,
  spaced,
} from "./kit"
import * as matte from "./matte"
import * as protocol from "./protocol"
import * as studio from "./studio"

const full = (
  id: string,
  name: string,
  style: EmailStyle,
  use: string,
  content: Email
): ReadyMadeEmail => ({ id, name, category: "full", style, use, content })

const section = (
  category: ReadyMadeSection["category"],
  id: string,
  name: string,
  style: EmailStyle,
  use: string,
  content: Stripe
): ReadyMadeSection => ({ version: emailVersion, id, name, category, style, use, content })

/**
 * All of them, by category, in the order they are shown: families that look
 * alike never stand next to each other. The designs come from others: see
 * LICENSE.txt.
 */
export const readyMade: ReadyMade[] = [
  full("barebone-welcome", "Welcome", "Barebone", "Welcome new people and show them the first steps", barebone.bareboneWelcome),
  full("arcane-sale", "Sale with a code", "Arcane", "Offer a discount with a code and show products", arcane.arcaneSale),
  full("matte-update", "Monthly update", "Matte", "Tell what is new this month", matte.matteUpdate),
  full("protocol-launch", "Product launch", "Protocol", "Present something new, with pictures and a quote", protocol.protocolLaunch),
  full("studio-newsletter", "Newsletter with stories", "Studio", "Tell a few stories with large pictures", studio.studioNewsletter),
  full("arcane-order", "Order confirmation", "Arcane", "Say thank you and list what was ordered", arcane.arcaneOrder),
  full("barebone-release-notes", "Release notes", "Barebone", "Show what is new in your product", barebone.bareboneReleaseNotes),
  full("matte-activation", "Confirm the address", "Matte", "Ask new people to confirm their email address", matte.matteActivation),
  full("studio-abandoned-cart", "Abandoned cart", "Studio", "Remind somebody of what is still in the cart", studio.studioAbandonedCart),
  full("protocol-month", "Letter of the month", "Protocol", "Write to everybody once a month", protocol.protocolMonth),
  full("arcane-newsletter", "Magazine letter", "Arcane", "A longer letter with tips, a quote and a story", arcane.arcaneNewsletter),
  full("studio-shipping", "Order on its way", "Studio", "Tell that a parcel left, and answer the usual questions", studio.studioShipping),
  full("barebone-password", "New password", "Barebone", "Let somebody choose a new password", barebone.barebonePassword),
  full("matte-receipt", "Payment received", "Matte", "Send a receipt and the next steps", matte.matteReceipt),
  full("studio-product", "One product", "Studio", "Present a single product", studio.studioProduct),
  full("arcane-welcome", "Welcome to the club", "Arcane", "Welcome new customers and show products", arcane.arcaneWelcome),
  full("barebone-letter", "Plain letter", "Barebone", "Write personally, without pictures", barebone.bareboneLetter),
  full("protocol-member", "New member", "Protocol", "Thank somebody for a plan and help with the start", protocol.protocolMember),
  full("matte-welcome", "The first week", "Matte", "Welcome new people with three small tasks", matte.matteWelcome),
  full("arcane-cart", "Cart with a quote", "Arcane", "Remind somebody of a cart in a quiet way", arcane.arcaneCart),
  full("barebone-subscribed", "Subscription started", "Barebone", "Confirm a plan and its price", barebone.bareboneSubscribed),
  full("studio-activation", "One last step", "Studio", "Ask new customers to confirm their email address", studio.studioActivation),

  section("header", "studio-header-news", "News line and logo", "Studio", "One short piece of news above the logo", studio.studioHeader),
  section("header", "arcane-header-menu", "Logo above a menu", "Arcane", "A shop with a few departments", arcane.arcaneMenu),
  section("header", "barebone-header-words", "Logo and a word", "Barebone", "The logo, and what the email is about", barebone.bareboneHeader),
  section("header", "protocol-header-menu", "Logo beside a menu", "Protocol", "The logo and three links in one line", protocol.protocolMenu),
  section("header", "matte-header-button", "Logo and a button", "Matte", "The logo, and one thing to click", matte.matteHeader),
  section("header", "studio-header-logo", "Logo in the middle", "Studio", "Only the logo", studio.studioLogo),

  section("hero", "arcane-hero-code", "Discount code", "Arcane", "A code in large letters above a picture", spaced(arcane.arcaneOffer, 56, 0)),
  section("hero", "barebone-hero-card", "Picture in a card", "Barebone", "A warm welcome with a picture and a button", spaced(barebone.bareboneWelcomeHero, 24, 24)),
  section("hero", "protocol-hero-launch", "Loud title", "Protocol", "Something new, with a wide picture", spaced(protocol.protocolHero, 24, 56)),
  section("hero", "studio-hero-product", "One product, large", "Studio", "Put a single product into the light", studio.studioHero),
  section("hero", "matte-hero-collage", "Paper collage", "Matte", "News of the month below a large picture", matte.matteHero),
  section("hero", "arcane-hero-welcome", "Large word", "Arcane", "One word, two lines, one photo", arcane.arcaneHello),
  section("hero", "barebone-hero-words", "Only words", "Barebone", "A title and a sentence, without a picture", spaced(barebone.bareboneTextHero, 24, 24)),

  section("body", "barebone-body-steps", "Four steps", "Barebone", "Explain how to start", spaced(barebone.bareboneSteps, 56, 56)),
  section("body", "matte-body-list", "List with arrows", "Matte", "Several short things that lead somewhere", matte.matteList),
  section("body", "protocol-body-rows", "Pictures and words", "Protocol", "Three advantages, each with a picture", spaced(protocol.protocolList, 48, 48)),
  section("body", "arcane-body-tips", "Three tips", "Arcane", "Give advice, with numbers", spaced(arcane.arcaneTips, 72, 64)),
  section("body", "studio-body-questions", "Questions and answers", "Studio", "Answer what people usually ask", studio.studioQuestions),
  section("body", "barebone-body-features", "Two cards", "Barebone", "Two things side by side", spaced(barebone.bareboneFeatures, 56, 56)),
  section("body", "matte-body-features", "Two pictures", "Matte", "Two pieces of news with pictures", spaced(matte.matteFeatures, 56, 56)),
  section("body", "protocol-body-articles", "Two articles", "Protocol", "Lead to your blog", spaced(protocol.protocolArticles, 56, 56)),
  section("body", "studio-body-story", "A story", "Studio", "One wide picture with a few words", spaced(studio.studioStory, 48, 56)),
  section("body", "barebone-body-list", "Small pictures", "Barebone", "Three smaller things in a list", barebone.bareboneList),
  section("body", "arcane-body-story", "Photo and story", "Arcane", "One photo and a text to read on", spaced(arcane.arcaneStory, 56, 64)),
  section("body", "barebone-body-letter", "Letter", "Barebone", "Write a few personal words", spaced(barebone.bareboneLetterBody, 24, 24)),
  section("body", "studio-body-promises", "Three promises", "Studio", "Say what people can count on", studio.studioPromises),

  section("cta", "matte-cta-phone", "With a phone", "Matte", "Bring people into your app", matte.matteCta),
  section("cta", "barebone-cta-card", "Card with your sign", "Barebone", "One sentence and one button", spaced(barebone.bareboneCta, 24, 24)),
  section("cta", "arcane-cta-card", "Light card", "Arcane", "Ask for one thing at the end of an email", arcane.arcaneCta),
  section("cta", "protocol-cta-plain", "Title and button", "Protocol", "Short and loud", protocol.protocolCta),
  section("cta", "matte-cta-papers", "Paper pieces", "Matte", "A playful invitation", matte.mattePapers),
  section("cta", "studio-cta-trial", "Dark button", "Studio", "Offer to try something", studio.studioCta),

  section("products", "arcane-products-rows", "Two products with photos", "Arcane", "Two products, left and right in turn", arcane.arcaneProducts),
  section("products", "studio-products-pair", "Two products with prices", "Studio", "Two products side by side", studio.studioPair),
  section("products", "barebone-products-one", "One product", "Barebone", "A picture, a price and a button", barebone.bareboneProduct),
  section("products", "arcane-products-kept", "Products in the cart", "Arcane", "Show what is still in the cart", spaced(arcane.arcaneKept, 48, 48)),
  section("products", "studio-products-cart", "One line and a total", "Studio", "Show an order with one product", spaced(studio.studioCart, 48, 48)),
  section("products", "arcane-products-order", "Order with all sums", "Arcane", "List an order with shipping and tax", spaced(arcane.arcaneOrderList, 56, 56)),
  section("products", "matte-products-sums", "Bill", "Matte", "Show what was paid", spaced(matte.matteSums, 48, 48)),

  section("quote", "studio-quote-stars", "Five stars", "Studio", "What a customer says, with stars", spaced(studio.studioQuote, 40, 40)),
  section("quote", "arcane-quote-large", "Large words", "Arcane", "A quote that fills the page", arcane.arcaneQuote),
  section("quote", "barebone-quote-numbers", "Three numbers", "Barebone", "Show what you reached", barebone.bareboneNumbers),
  section("quote", "protocol-quote-frame", "In a frame", "Protocol", "One sentence in a thin frame", spaced(protocol.protocolQuote, 40, 40)),
  section("quote", "matte-quote-soft", "On green", "Matte", "A quote on a soft color", matte.mattePraise),
  section("quote", "protocol-quote-statement", "Two tones", "Protocol", "One strong sentence and its reason", spaced(protocol.protocolStatement, 64, 64)),

  section("footer", "barebone-footer-centered", "Everything centered", "Barebone", "Address, social links and unsubscribing", barebone.bareboneFooter),
  section("footer", "protocol-footer-links", "Many links", "Protocol", "Two lists of links beside the logo", protocol.protocolLinksFooter),
  section("footer", "matte-footer-line", "Logo and social links", "Matte", "Short, on a soft color", matte.matteLineFooter),
  section("footer", "arcane-footer-menu", "Goodbye with a menu", "Arcane", "A last sentence, a menu and social links", arcane.arcaneMenuFooter),
  section("footer", "studio-footer-help", "Offer of help", "Studio", "Say how to reach you", studio.studioHelpFooter),
  section("footer", "arcane-footer-left", "Plain, on the left", "Arcane", "Address, social links and unsubscribing", arcane.arcaneFooter),
]

export const readyMadeIn = (category: ReadyMadeCategory) =>
  readyMade.filter((each) => each.category === category)

/** A full email as it is, a section as an email of its own. */
export const readyMadeAsEmail = (each: ReadyMade): Email =>
  each.category === "full" ? each.content : moduleAsEmail(each)

export { readyMadeCategories }
export type { EmailStyle, ReadyMade, ReadyMadeCategory }
