# Gemini로 친구 캐릭터 시트 만들기

보리(시바견)와 같은 그림체로 나머지 11마리를 만드는 지시문 세트입니다.

## 순서 (한 마리당 새 대화 하나)

1. Gemini에서 **새 대화**를 엽니다.
2. **보리 그림체 참고 이미지**(`assets/sprite-src/shiba/sheet1.png`)를 첨부하고, 아래 **1단계 지시문**의 `[캐릭터]` 자리에 그 친구의 설명을 넣어 보냅니다.
3. 결과가 마음에 들면, **같은 대화에서** **2단계 지시문**(시트 1)을 보냅니다. 첨부는 필요 없습니다.
4. 이어서 **3단계 지시문**(시트 2)을 보냅니다.
5. 시트 1, 시트 2 두 장을 보내 주세요. 파일 이름은 상관없고, 어느 친구인지만 알려 주시면 됩니다.

잘 안 나온 칸은 맨 아래 **보충 지시문**으로 그 칸만 다시 뽑으면 됩니다.

---

## 1단계: 디자인 (보리 참고 이미지 첨부)

```
The attached sheet shows "Bori", a Shiba Inu from my desktop-pet game. Use it ONLY as a style reference: the same chibi proportions, the same pixel size, outline, shading and palette feel, the same big round glossy eyes and pink blush.

Design a NEW character in exactly that style: [캐릭터]

Show the new character three times: standing facing right, sitting facing right, and sitting facing the viewer.
Flat solid pure green (#00FF00) background, no text, no labels.
```

## 2단계: 시트 1 (같은 대화)

```
Now draw a 4x4 animation sprite sheet of THIS new character (keep its exact face, colors, size and the Bori-style pixel art). Draw every pose fresh with natural, lively body language.

Cells, left to right, top to bottom:
1-6: walk cycle facing right, 6 frames (legs alternate, slight body bounce, ears and tail follow the motion)
7-8: sitting facing right, tail wag, 2 frames
9: sitting facing right, eyes closed (blink)
10: sitting facing right, happy: eyes closed in "^ ^" arcs, tongue out
11: sitting facing right, big yawn, eyes squeezed shut
12: sitting facing RIGHT in side view (not facing the viewer), sad: ears drooping, half-closed eyes, flat mouth, tail down
13-14: sleeping curled up facing right, 2 breathing frames
15: sitting at the very edge of a table facing right, head bent far down so the face points at the floor below, curious eyes looking down
16: crouching low facing right, about to jump

Rules: same character size in every cell, feet on the same ground line at the bottom of each cell, one character per cell, nothing crossing into the next cell, no motion lines or sparkles, flat solid pure green (#00FF00) background, no text, no labels, no grid lines.
```

## 3단계: 시트 2 (같은 대화)

```
Now sheet 2 of the same character, same style and size, 4x4 grid, left to right, top to bottom:
1: jumping up, facing right, legs tucked under the body
2: coming down from a jump, facing right, front legs reaching forward and down
3: landing, facing right, body squashed a little, legs bent
4: falling surprised, facing right: legs spread out, round eyes, small "o" mouth (surprised, not hurt or scared)
5: hanging, facing the viewer: both front paws hooked over a horizontal edge at chin height, body dangling straight down, hind legs hanging forward showing pink paw pads
6: same as 5 with the hind legs swung to the other side
7: big stretch (play bow), facing right: front legs stretched forward on the ground, rear end up, eyes closed
8: standing facing right, relaxed
9: lying on its back belly-up, paws in the air, happy closed eyes, tongue out
10: same as 9 with the paws in a different position
11: standing facing right, body bent into a "C", nose almost touching its own tail (chasing its tail)
12: same as 11 from a slightly different moment, mouth open reaching for the tail
13: sitting facing right, happy (eyes "^ ^", mouth open smile)
14: sitting facing right, sad (same as sheet 1 cell 12, slightly different tail)
15: sitting facing right, looking down over an edge (same idea as sheet 1 cell 15)
16: standing facing right, looking back over its shoulder at its tail

Rules: same character size in every cell, feet on the same ground line (except 1-4 in the air and 5-6 hanging), one character per cell, nothing crossing into the next cell, no motion lines or sparkles, flat solid pure green (#00FF00) background, no text, no labels, no grid lines.
```

## 보충 지시문 (빠진 칸만 다시, 같은 대화)

```
Same character, same style and size. Draw a 2x2 grid:
1: [다시 그릴 동작 1]
2: [다시 그릴 동작 2]
3: [다시 그릴 동작 3]
4: [다시 그릴 동작 4]
Flat solid pure green (#00FF00) background, one character per cell, nothing crossing into the next cell, no motion lines, no text.
```

---

## [캐릭터] 자리에 넣을 설명

**두부 (몰티즈)**
```
"Dubu", a Maltese puppy: pure white fluffy coat with soft cream shading, long floppy ears covered in fluffy fur that hang beside the face, a fluffy plume tail that arches over the back, black button nose, big round glossy dark eyes, pink blush.
```

**까미 (블랙탄)**
```
"Kkami", a black-and-tan Shiba-type puppy: glossy black coat on the back, head and tail, warm tan on the muzzle, cheeks, chest and legs, two tan eyebrow dots above the eyes, white socks, pointed upright ears, a fluffy curled tail over the back, big round glossy dark eyes (add a thin light rim so they stand out on the black fur), pink blush.
```

**치즈 (치즈 태비 고양이)**
```
"Cheese", an orange tabby kitten: bright orange coat with darker orange stripes on the back, legs and a ringed tail, an "M" stripe on the forehead, cream muzzle, chest and belly, large pointed ears with pink insides, long upright tail with a slight curl at the tip, whiskers, amber eyes in the same big round glossy style, pink nose and blush.
```

**턱이 (턱시도 고양이)**
```
"Tux", a tuxedo kitten: black coat with a white muzzle, a thin white blaze up the forehead, white chest bib and white paws, large pointed ears with pink insides, long upright black tail, white whiskers, yellow-green eyes in the same big round glossy style (add a thin light rim so they stand out on the black fur), pink nose and blush.
```

**하늘 (러시안 블루)**
```
"Haneul", a Russian Blue kitten: soft blue-gray plush coat all over with lighter silver highlights, large pointed ears, long upright tail, light gray whiskers, bright green eyes in the same big round glossy style, gray-pink nose, pink blush.
```

**콩이 (웰시코기)**
```
"Kongi", a Welsh Corgi puppy: orange-red and white coat, white muzzle, a white blaze up the forehead, white chest, belly and socks, very short legs and a long body, big upright pointed ears, a short fluffy tail, big round glossy dark eyes, pink blush.
```

**초코 (갈색 푸들)**
```
"Choco", a red-brown toy poodle puppy: curly chocolate-brown coat made of round fluffy curls, long curly floppy ears, a round fluffy pom-pom tail, big round glossy dark eyes, dark brown nose, pink blush.
```

**백구 (진돗개)**
```
"Baekgu", a white Korean Jindo puppy: cream-white coat with very light beige shading, slightly lighter muzzle and belly, pointed upright ears with pink insides, a thick curled tail over the back, big round glossy dark eyes, black nose, pink blush.
```

**밤이 (검은 고양이)**
```
"Bami", a black kitten: glossy black coat with dark purple-gray highlights, large pointed ears with pink insides, long upright tail, light gray whiskers, golden-yellow eyes in the same big round glossy style (add a thin light rim so they stand out on the black fur), pink nose, soft blush.
```

**눈송이 (흰 고양이)**
```
"Snowy", a white kitten: pure white soft coat with pale blue-gray shading, large pointed ears with pink insides, long upright fluffy tail, white whiskers, light blue eyes in the same big round glossy style, pink nose and blush.
```

**모카 (고등어 태비)**
```
"Mocha", a gray mackerel tabby kitten: gray-brown coat with dark gray stripes on the back, legs and a ringed tail, an "M" stripe on the forehead, cream-white muzzle, chest and belly, large pointed ears with pink insides, long upright tail, whiskers, green eyes in the same big round glossy style, pink nose and blush.
```

## 팁

- 1단계에서 그림체가 보리와 다르면 "Closer to the attached Bori style: same eye shape, same outline thickness, same pixel size"를 덧붙여 다시 뽑습니다.
- 칸 순서가 섞이면 "Keep the exact cell order I listed"라고 한 번 더 말합니다.
- 고양이는 매달리기(시트 2의 5·6번)를 잘 틀립니다. 앞발 두 개가 턱 높이에 걸쳐 있고 몸이 아래로 늘어지면 성공입니다.
