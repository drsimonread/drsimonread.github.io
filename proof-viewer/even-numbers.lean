/-!
# Even numbers

A first example for the proof viewer's Lean reader, sized for a first course
in proofs. It needs only core Lean 4 (no Mathlib).
-/

namespace EvenNumbers

/-- A natural number is even when it is twice some number. -/
def IsEven (n : Nat) : Prop := ∃ k, n = 2 * k

/-- The sum of two even numbers is even. -/
theorem even_add_even {m n : Nat} (evenM : IsEven m) (evenN : IsEven n) :
    IsEven (m + n) := by
  obtain ⟨j, mIsTwoJ⟩ := evenM
  obtain ⟨k, nIsTwoK⟩ := evenN
  have sum : m + n = 2 * (j + k) := by
    rw [mIsTwoJ, nIsTwoK]
    omega
  exact ⟨j + k, sum⟩

/-- An even number times any number is even. -/
theorem even_mul {m : Nat} (evenM : IsEven m) (n : Nat) : IsEven (m * n) := by
  obtain ⟨j, mIsTwoJ⟩ := evenM
  have product : m * n = 2 * (j * n) := by
    rw [mIsTwoJ, Nat.mul_assoc]
  exact ⟨j * n, product⟩

/-- Twice any number is even. Nothing below uses this, so the reader leaves it
out of the outline of the main theorem. -/
theorem even_double (n : Nat) : IsEven (2 * n) :=
  ⟨n, rfl⟩

/-- The sum of the first `n` odd numbers. -/
def sumOfOdds : Nat → Nat
  | 0 => 0
  | n + 1 => sumOfOdds n + (2 * n + 1)

/-- The sum of the first `n` odd numbers is `n * n`. -/
theorem sumOfOdds_eq_square (n : Nat) : sumOfOdds n = n * n := by
  induction n with
  | zero => rfl
  | succ n hypothesis =>
    have unfolded : sumOfOdds (n + 1) = sumOfOdds n + (2 * n + 1) := rfl
    have square : (n + 1) * (n + 1) = n * n + (2 * n + 1) := by
      rw [Nat.add_mul, Nat.mul_add]
      omega
    rw [unfolded, hypothesis, square]

/-- The main theorem: if `a` and `b` are even, so is `a * c + b`. -/
theorem even_combination {a b : Nat} (evenA : IsEven a) (evenB : IsEven b) (c : Nat) :
    IsEven (a * c + b) := by
  have first : IsEven (a * c) := even_mul evenA c
  exact even_add_even first evenB

end EvenNumbers

#print axioms EvenNumbers.even_combination
#print axioms EvenNumbers.sumOfOdds_eq_square
