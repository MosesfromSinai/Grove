// "Text us" for restaurant owners. The sms: link opens Messages with the text filled in on
// iPhone and Android ("?&body=" works on both). Desktops can't send texts, so from lg up the
// number is also shown to text from a phone.
// 555-0142 is a fictional demo number: replace it with Grove's real number before launch.
const SMS_HREF = "sms:+19515550142?&body=Hi%20Grove!%20I%20own%20a%20restaurant%20near%20campus%20and%20want%20to%20learn%20more.";

export function OwnerTextLink({ className = "" }: { className?: string }) {
  return (
    <p className={`flex flex-wrap items-center justify-center gap-x-1.5 text-sm text-ink-muted ${className}`}>
      Own a restaurant near campus?
      <a href={SMS_HREF} className="inline-flex min-h-11 items-center rounded-button px-1 font-bold text-green-dark underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-green">
        Text us →
      </a>
      <span className="hidden text-ink-fine lg:inline">(951) 555-0142</span>
    </p>
  );
}
