/* The approved PDF is the source of truth for these backup slides.
   The engine displays their corresponding reviewed slide image. */
(function () {
  const topics = [
    ["Thank you / Questions", "End of the timed presentation. Stop here. Use Q for the appendix or S to advance."],
    ["Vision Transformer", "A patch becomes a vector; self-attention contextualizes it. LLaVA receives the projected encoder features."],
    ["CLIP", "CLIP contrastive pretraining aligns image and text embeddings. SHIELD adapts this to compare patches against caption tokens."],
    ["Token re-weighting", "Toy similarity matrix. Select caption tokens by column maxima, then patch weights by row maxima; only the visual features receive gain."],
    ["Caption embedding paths", "CLIP token features guide patch selection; LLaVA embeddings of selected caption spans also enter only the clean language-model input."],
    ["Noise subtraction", "Average 32 random-input encoder outputs, then subtract the released scale of 0.1. The values shown are illustrative."],
    ["Contrastive decoding", "Toy logits demonstrate 3C − 2A and the clean plausibility mask. A high contrast score alone is insufficient."],
    ["Hallucination taxonomy", "The review covers six hallucination patterns. POPE evaluates object-existence questions, only one part of this taxonomy."],
    ["Causes, detection and mitigation", "SHIELD intervenes at encoding and decoding. Better F1 does not isolate which component produced the error."],
    ["Benchmarks and research gaps", "Different benchmarks cover different types of hallucination; POPE is not a general reliability test."]
  ];
  topics.forEach(([title, note], i) => Deck.slide({
    n: i + 9, title, seconds: 0, steps: 0, html: "", notes: [note],
    reviewedOnly: true
  }));
})();
