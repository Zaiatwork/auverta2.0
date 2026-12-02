// The word inside the brackets: a window about 1.15 words wide, through which a strip of "word word word " slides
// left one word every 3 s, forever, so letters are clipped at both brackets ("(our f)", "(ur fo)").
// Pure CSS; reduced motion shows the plain word.
export default function MarqueeWord({ word }: { word: string }) {
  return (
    <span className="relative inline-block overflow-hidden align-bottom">
      {/* sizes the window: the word plus a space, ~1.15 words */}
      <span className="invisible whitespace-pre">{`${word} `}</span>
      <span className="absolute left-0 top-0 flex whitespace-pre motion-safe:animate-[marquee-unit_3s_linear_infinite]">
        {`${word} ${word} ${word} `}
      </span>
    </span>
  )
}
