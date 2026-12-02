// The word inside the brackets: a fixed window one "word " wide (sized by the invisible copy, so it never changes
// while the strip moves), through which a strip of "word word word " slides left one word every 3 s, forever.
// A small gap from each bracket keeps the cut clean ("(our f)", "(ur fo)"). No faded edges: a CSS mask inside the
// difference-blended copy paints bright bars instead of fading.
// Pure CSS; reduced motion shows the plain word.
export default function MarqueeWord({ word }: { word: string }) {
  return (
    <span className="relative mx-[0.06em] inline-block overflow-hidden align-bottom">
      {/* sizes the window: the word plus a space */}
      <span className="invisible whitespace-pre">{`${word} `}</span>
      <span className="absolute left-0 top-0 flex whitespace-pre motion-safe:animate-[marquee-unit_3s_linear_infinite]">
        {`${word} ${word} ${word} `}
      </span>
    </span>
  )
}
