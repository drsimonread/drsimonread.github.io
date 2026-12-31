import Mathlib

/-!
# π is transcendental

A short proof on top of Mathlib. It rests on Mathlib's Lindemann-Weierstrass
theorem (`Complex.linearIndependent_exp`), which it restates and does not
reprove, and on Euler's identity (`Complex.exp_pi_mul_I`).

Credit: the proof of `hermite_lindemann` below is Mathlib's proof of
`Complex.transcendental_exp` with the names changed. That proof is by Yuyang
Zhao, in `Mathlib/NumberTheory/Transcendental/Lindemann/Basic.lean`, released
under the Apache 2.0 licence.

Mathlib already has this theorem as `Real.transcendental_pi`. This file exists
to show the argument step by step; the theorem names match the steps of the
structured proof in `pi-transcendental-proof.json`.
-/

namespace PiTranscendental

/-! ## Step 2: if π is algebraic, so is πi. -/

/-- A real number that is algebraic is still algebraic when we view it as a
complex number. -/
theorem pi_complex_algebraic (piAlgebraic : IsAlgebraic ℤ Real.pi) :
    IsAlgebraic ℤ (Real.pi : ℂ) :=
  piAlgebraic.algebraMap

/-- `i` is algebraic, because `i ^ 2 = -1`. -/
theorem i_algebraic : IsAlgebraic ℤ Complex.I :=
  IsAlgebraic.of_pow (n := 2) two_pos (by rw [Complex.I_sq]; exact isAlgebraic_one.neg)

theorem pi_mul_i_algebraic (piAlgebraic : IsAlgebraic ℤ Real.pi) :
    IsAlgebraic ℤ ((Real.pi : ℂ) * Complex.I) :=
  (pi_complex_algebraic piAlgebraic).mul i_algebraic

/-! ## Step 3: πi is not zero. -/

theorem pi_mul_i_ne_zero : (Real.pi : ℂ) * Complex.I ≠ 0 := by
  simp [Real.pi_ne_zero]

/-! ## Step 4: so exp (πi) is transcendental. This is the hard part. -/

/-- The Lindemann-Weierstrass theorem, stated as Mathlib states it: the
exponentials of distinct algebraic numbers are linearly independent over the
algebraic numbers. Mathlib proves it; we only restate it. -/
theorem lindemann_weierstrass {ι : Type*} (u : ι → ℂ)
    (algebraic : ∀ i, IsAlgebraic ℚ (u i)) (distinct : Function.Injective u) :
    LinearIndependent (integralClosure ℚ ℂ) fun i => Complex.exp (u i) :=
  Complex.linearIndependent_exp u algebraic distinct

/-- The Hermite-Lindemann theorem: if `a` is algebraic and not zero, then
`exp a` is transcendental. The proof is Mathlib's (see the credit above). -/
theorem hermite_lindemann {a : ℂ} (nonzero : a ≠ 0) (algebraic : IsAlgebraic ℤ a) :
    Transcendental ℤ (Complex.exp a) := by
  intro expAlgebraic
  let expA : integralClosure ℚ ℂ :=
    ⟨_, (expAlgebraic.extendScalars (algebraMap ℤ ℚ).injective_int).isIntegral⟩
  have independent := lindemann_weierstrass ![a, 0]
    (by simp [algebraic.extendScalars (algebraMap ℤ ℚ).injective_int, isAlgebraic_zero])
    (by simpa [Subtype.ext_iff])
  have bothZero := Fintype.linearIndependent_iff.mp independent ![1, -expA]
    (by simp [expA, Algebra.smul_def])
  simp at bothZero

theorem exp_pi_mul_i_transcendental (piAlgebraic : IsAlgebraic ℤ Real.pi) :
    Transcendental ℤ (Complex.exp (Real.pi * Complex.I)) :=
  hermite_lindemann pi_mul_i_ne_zero (pi_mul_i_algebraic piAlgebraic)

/-! ## Step 5: but exp (πi) = -1, which is algebraic. -/

theorem exp_pi_mul_i_algebraic :
    IsAlgebraic ℤ (Complex.exp (Real.pi * Complex.I)) := by
  rw [Complex.exp_pi_mul_I]
  exact isAlgebraic_one.neg

/-! ## The theorem -/

theorem pi_transcendental : Transcendental ℤ Real.pi := by
  intro piAlgebraic
  exact exp_pi_mul_i_transcendental piAlgebraic exp_pi_mul_i_algebraic

end PiTranscendental

#print axioms PiTranscendental.pi_transcendental
