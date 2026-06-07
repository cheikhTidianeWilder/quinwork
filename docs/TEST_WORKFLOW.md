# QuinWork — Plan de test complet du workflow

> Ce fichier contient toutes les données et étapes pour tester l'application
> du début à la fin, en simulant une vraie quincaillerie.
> 
> **Durée estimée du test complet : 45 minutes**  
> **Connexion :** admin@quinwork.com / Admin@2024

---

## AVANT DE COMMENCER

✅ Backend démarré : `cd quinlaye-api && php artisan serve`  
✅ Frontend démarré : `cd quinlaye-app && npm run dev`  
✅ Ouvrir le navigateur sur `http://localhost:5173`

---

## ÉTAPE 1 — Connexion et dashboard

### Test 1.1 — Page de connexion
1. Aller sur `http://localhost:5173`
2. Vous devez être redirigé vers `/login`
3. Tester avec un mauvais mot de passe → **doit afficher une erreur toast rouge**
4. Se connecter avec : `admin@quinwork.com` / `Admin@2024`
5. → Doit rediriger vers le dashboard avec un toast "Bienvenue !"

**Vérification :** Dashboard vide (ventes = 0, solde = 0, alertes = 0)

---

## ÉTAPE 2 — Création des catégories (9 catégories)

**Où :** Menu → Catégories → "+ Nouvelle catégorie"

Créer les catégories suivantes **dans cet ordre** :

| # | Nom | Description |
|---|---|---|
| 1 | Ciment & Béton | Ciments, sables, graviers et adjuvants |
| 2 | Peinture | Peintures murales, laques, vernis, primaires |
| 3 | Tuyauterie | Tuyaux PVC, raccords, robinetterie, vannes |
| 4 | Électricité | Câbles, prises, interrupteurs, disjoncteurs |
| 5 | Quincaillerie | Vis, clous, boulons, chevilles, serrures |
| 6 | Outils | Outils manuels et électroportatifs |
| 7 | Fer & Métal | Ronds à béton, tôles, profilés métalliques |
| 8 | Bois | Planches, contreplaqués, lattes, chevrons |
| 9 | Sanitaire | WC, lavabos, baignoires, faïences |

**Vérification :** Page Catégories affiche 9 cartes avec des couleurs différentes.

---

## ÉTAPE 3 — Création des fournisseurs (4 fournisseurs)

**Où :** Menu → Fournisseurs → "+ Nouveau fournisseur"

| # | Nom | Téléphone | Email | Adresse |
|---|---|---|---|---|
| 1 | SONACHIM SA | 33 820 10 10 | contact@sonachim.sn | Zone Industrielle, Dakar |
| 2 | Matériaux Thiès SARL | 77 540 22 33 | info@matthies.sn | Thiès Centre |
| 3 | Ferro Construction | 70 123 45 67 | ferro@gmail.com | Guédiawaye |
| 4 | Électro Dakar | 76 987 65 43 | — | Parcelles Assainies |

**Vérification :** Liste de 4 fournisseurs avec initiales en couleur.

---

## ÉTAPE 4 — Création des produits (15 produits)

**Où :** Menu → Produits → "+ Nouveau produit"

> ⚠️ Respecter les prix et stocks minimums — ils servent à déclencher les alertes plus tard.

### Groupe A — Ciment & Béton (catégorie : Ciment & Béton)

| Nom | Réf | Prix achat | Prix vente | Stock initial | Stock mini | Unité |
|---|---|---|---|---|---|---|
| Ciment CPA 42,5 kg | CIM-001 | 4 500 | 5 000 | 120 | 20 | sac |
| Ciment CPJ 32,5 kg | CIM-002 | 3 800 | 4 200 | 80 | 15 | sac |
| Sable fin (brouette) | SAB-001 | 1 500 | 2 000 | 50 | 10 | brouette |

### Groupe B — Peinture (catégorie : Peinture)

| Nom | Réf | Prix achat | Prix vente | Stock initial | Stock mini | Unité |
|---|---|---|---|---|---|---|
| Peinture murale blanche 5L | PEI-001 | 8 500 | 10 000 | 30 | 5 | bidon |
| Laque glycéro blanche 1L | PEI-002 | 4 200 | 5 500 | 20 | 4 | pot |
| Primaire d'accrochage 1L | PEI-003 | 3 000 | 4 000 | 15 | 3 | pot |

### Groupe C — Tuyauterie (catégorie : Tuyauterie)

| Nom | Réf | Prix achat | Prix vente | Stock initial | Stock mini | Unité |
|---|---|---|---|---|---|---|
| Tuyau PVC ø110 (barre 4m) | TUY-001 | 6 000 | 7 500 | 25 | 5 | barre |
| Robinet mélangeur chrome | PLO-001 | 12 000 | 16 000 | 10 | 2 | pièce |

### Groupe D — Quincaillerie (catégorie : Quincaillerie)

| Nom | Réf | Prix achat | Prix vente | Stock initial | Stock mini | Unité |
|---|---|---|---|---|---|---|
| Vis à bois 4×40 (boîte 200) | VIS-001 | 1 800 | 2 500 | 40 | 8 | boîte |
| Cadenas 50mm | SER-001 | 2 500 | 3 500 | 15 | 3 | pièce |
| Colle forte 500g | COL-001 | 1 200 | 1 800 | 25 | 5 | tube |

### Groupe E — Fer & Métal (catégorie : Fer & Métal)

| Nom | Réf | Prix achat | Prix vente | Stock initial | Stock mini | Unité |
|---|---|---|---|---|---|---|
| Rond à béton ø10 (barre 12m) | FER-001 | 8 500 | 10 000 | 60 | 10 | barre |
| Tôle galvanisée 2m×1m | TOL-001 | 14 000 | 17 000 | 20 | 4 | feuille |

### Groupe F — Électricité (catégorie : Électricité)

| Nom | Réf | Prix achat | Prix vente | Stock initial | Stock mini | Unité |
|---|---|---|---|---|---|---|
| Câble électrique 2,5mm² (rouleau 100m) | CAB-001 | 22 000 | 28 000 | 8 | 2 | rouleau |
| Disjoncteur 16A | DIS-001 | 4 500 | 6 000 | 12 | 3 | pièce |

**Vérification :**
- Liste de 15 produits
- Tous en vert "En stock"
- Marges calculées correctement
- Cloche 🔔 = 0 alerte (stocks OK)

---

## ÉTAPE 5 — Premier approvisionnement

**Scénario :** Vous recevez une livraison de SONACHIM SA le jour J.

**Où :** Menu → Approvisionnements → "+ Nouvel approvisionnement"

**Données à saisir :**
- Fournisseur : SONACHIM SA
- Date : aujourd'hui

| Produit | Quantité | Prix achat |
|---|---|---|
| Ciment CPA 42,5 kg | 50 | 4 500 |
| Ciment CPJ 32,5 kg | 30 | 3 800 |
| Peinture murale blanche 5L | 15 | 8 500 |

**Vérifications après validation :**
- [ ] Toast vert "Approvisionnement enregistré ! Le stock a été mis à jour."
- [ ] Ciment CPA : stock passe de 120 → **170 sacs**
- [ ] Ciment CPJ : stock passe de 80 → **110 sacs**
- [ ] Peinture murale : stock passe de 30 → **45 bidons**
- [ ] Page Stock → 3 nouveaux mouvements de type "entrée"

---

## ÉTAPE 6 — Ventes (5 scénarios)

### Vente 6.1 — Vente comptant simple (espèces)

**Scénario :** Un maçon achète du ciment et des vis.

**Données :**
- Date : aujourd'hui
- Client : (laisser vide — "Client comptant")
- Mode paiement : **Espèces**

| Produit | Quantité | Prix unitaire |
|---|---|---|
| Ciment CPA 42,5 kg | 10 | 5 000 |
| Vis à bois 4×40 (boîte 200) | 3 | 2 500 |

**Vérifications :**
- [ ] Total affiché : **57 500 FCFA**
- [ ] Toast "Vente enregistrée avec succès !"
- [ ] Ciment CPA : stock passe de 170 → **160 sacs**
- [ ] Vis à bois : stock passe de 40 → **37 boîtes**
- [ ] Caisse → 1 entrée automatique de 57 500 FCFA

---

### Vente 6.2 — Vente avec remise

**Scénario :** Un client régulier achète des matériaux, vous lui accordez 5 000 FCFA de remise.

**Données :**
- Client : (comptant)
- Mode paiement : Espèces
- Remise globale : **5 000**

| Produit | Quantité | Prix unitaire |
|---|---|---|
| Rond à béton ø10 | 5 | 10 000 |
| Tôle galvanisée | 2 | 17 000 |

**Vérifications :**
- [ ] Sous-total lignes : 50 000 + 34 000 = **84 000 FCFA**
- [ ] Total après remise : **79 000 FCFA**
- [ ] Caisse reçoit 79 000 FCFA (pas 84 000)

---

### Vente 6.3 — Vente à crédit (client enregistré)

**Prérequis :** Créer d'abord un client.

**Créer le client :**  
Menu → Clients → "+ Nouveau client"
- Nom : **Ibrahima Sow**
- Téléphone : 77 555 44 33
- Adresse : 12345

**Données de la vente :**
- Client : **Ibrahima Sow**
- Mode paiement : **Crédit**

| Produit | Quantité | Prix unitaire |
|---|---|---|
| Câble électrique 2,5mm² | 2 | 28 000 |
| Disjoncteur 16A | 4 | 6 000 |

**Vérifications :**
- [ ] Total : **80 000 FCFA**
- [ ] Statut vente : **"Crédit"** (badge orange)
- [ ] Client Ibrahima Sow : solde crédit = **80 000 FCFA**
- [ ] Cloche 🔔 → section "Crédits impayés" : Ibrahima Sow apparaît
- [ ] **Caisse ne reçoit rien** (c'est un crédit)

---

### Vente 6.4 — Vente qui déclenche une alerte stock

**Scénario :** Vous vendez presque tout le stock de robinets (stock mini = 2).

**Données :**
- Mode paiement : Espèces

| Produit | Quantité | Prix unitaire |
|---|---|---|
| Robinet mélangeur chrome | 8 | 16 000 |

**Vérifications :**
- [ ] Total : **128 000 FCFA**
- [ ] Robinet : stock passe de 10 → **2 pièces** (= stock minimum)
- [ ] Cloche 🔔 → badge rouge apparaît (au moins 1)
- [ ] Cloche → "Stock faible" → Robinet mélangeur chrome apparaît

---

### Vente 6.5 — Tentative de vente impossible (stock insuffisant)

**Scénario :** Tenter de vendre plus que le stock disponible.

**Données :**
- Mode paiement : Espèces

| Produit | Quantité | Prix unitaire |
|---|---|---|
| Robinet mélangeur chrome | 5 | 16 000 |

(Stock actuel = 2, vous en demandez 5)

**Vérification :**
- [ ] **Toast rouge d'erreur** : "Stock insuffisant pour le produit : Robinet mélangeur chrome (stock : 2)"
- [ ] Vente non enregistrée
- [ ] Stock inchangé

---

## ÉTAPE 7 — Annulation d'une vente

**Scénario :** La vente 6.1 a été faite par erreur. On l'annule.

**Où :** Menu → Ventes → trouver la vente #1 → "Annuler"

**Vérifications :**
- [ ] Popup de confirmation apparaît
- [ ] Après confirmation : toast "Vente annulée et stock restauré."
- [ ] Statut vente = **"Annulée"** (badge rouge)
- [ ] Ciment CPA : stock remonte de 160 → **170 sacs**
- [ ] Vis à bois : stock remonte de 37 → **40 boîtes**
- [ ] Stock → mouvements de type "entrée" créés (annulation)

---

## ÉTAPE 8 — Ajustement de stock (inventaire)

**Scénario :** Après comptage physique, vous constatez qu'il manque 2 sacs de sable (brisés lors de la manutention).

**Où :** Menu → Stock → "± Ajustement de stock"

**Données :**
- Produit : Sable fin (brouette)
- Quantité : **-2** (négatif = retrait)
- Motif : Casse lors du déchargement

**Vérifications :**
- [ ] Preview : "Stock actuel : 50 → Après : 48"
- [ ] Toast "−2 unités retirées du stock"
- [ ] Stock → mouvement "ajustement" visible avec le motif

---

## ÉTAPE 9 — Règlement de crédit client

**Scénario :** Ibrahima Sow vient payer 50 000 FCFA sur ses 80 000 FCFA de crédit.

**Où :** Menu → Clients → Ibrahima Sow → "Régler crédit"

**Données :**
- Montant à régler : **50 000**

**Vérifications :**
- [ ] Toast "Crédit réglé. Solde restant : 30 000 FCFA"
- [ ] Solde Ibrahima Sow = **30 000 FCFA** (baisse de 50 000)
- [ ] Caisse → entrée automatique de 50 000 FCFA avec motif "Règlement crédit client : Ibrahima Sow"
- [ ] Cloche 🔔 → Ibrahima Sow toujours présent (reste 30 000)

---

## ÉTAPE 10 — Deuxième approvisionnement (réapprovisionnement suite à alerte)

**Scénario :** Vous avez vu l'alerte sur les robinets. Vous commandez à Ferro Construction.

**Où :** Menu → Approvisionnements → "+ Nouvel approvisionnement"

**Données :**
- Fournisseur : Ferro Construction
- Date : aujourd'hui

| Produit | Quantité | Prix achat |
|---|---|---|
| Robinet mélangeur chrome | 12 | 12 000 |
| Câble électrique 2,5mm² | 5 | 22 000 |

**Vérifications :**
- [ ] Robinet : stock passe de 2 → **14 pièces** (dépasse le minimum de 2)
- [ ] Cloche 🔔 → l'alerte "Robinet" disparaît
- [ ] Câble : stock passe de 4 → **9 rouleaux**

---

## ÉTAPE 11 — Transactions manuelles en caisse

**Scénario :** Fin de journée, vous enregistrez les dépenses.

**Où :** Menu → Caisse → Formulaire "Ajouter une transaction"

| Type | Montant | Motif | Date |
|---|---|---|---|
| ↓ Sortie | 15 000 | Salaire journalier du magasinier | aujourd'hui |
| ↓ Sortie | 8 500 | Carburant livraison | aujourd'hui |
| ↓ Sortie | 5 000 | Achat petit matériel de bureau | aujourd'hui |

**Vérifications :**
- [ ] 3 nouvelles lignes de type "Sortie" dans la liste
- [ ] Solde du jour mis à jour (diminue de 28 500 FCFA)

---

## ÉTAPE 12 — Vérification du tableau de bord

**Où :** Menu → Tableau de bord

**Vérifications finales :**

| KPI | Valeur attendue |
|---|---|
| Ventes du jour | Somme des ventes payées (pas crédit, pas annulées) |
| Solde caisse | Total entrées - Total sorties |
| Alertes stock | Nombre de produits sous le minimum |

- [ ] Graphique des ventes affiche des données
- [ ] Top produits liste les produits vendus
- [ ] Si alertes > 0 : bannière rouge avec lien vers les produits

---

## ÉTAPE 13 — Test de la navbar

### Cloche 🔔
- [ ] Badge rouge visible si des alertes existent
- [ ] Clic → dropdown s'ouvre avec les sections
- [ ] Clic sur un produit en alerte → redirige vers Produits
- [ ] Clic sur un client en crédit → redirige vers Clients
- [ ] Clic ailleurs → dropdown se ferme

### Avatar (profil)
- [ ] Clic → dropdown s'ouvre avec les infos utilisateur
- [ ] Nom, email et rôle "Administrateur" affichés
- [ ] "Changer le mot de passe" → affiche le formulaire
- [ ] Tester changement avec mauvais mot de passe actuel → erreur toast
- [ ] "Déconnexion" → redirige vers login + toast "Vous êtes déconnecté"

---

## ÉTAPE 14 — Test de la recherche et filtres

### Produits
- [ ] Rechercher "ciment" → filtre la liste
- [ ] Cocher "⚠️ Stock faible" → affiche uniquement les produits en alerte
- [ ] Décocher → affiche tous les produits

### Ventes
- [ ] Filtrer par date de début et fin → seules les ventes de cette période apparaissent

### Clients / Fournisseurs
- [ ] Rechercher par nom → filtre instantané

---

## RÉCAPITULATIF DES VÉRIFICATIONS CRITIQUES

À la fin du test complet, vérifier ces points clés :

### Cohérence des stocks
```
Ciment CPA :
  Stock initial : 120
  + Appro 1     : +50  → 170
  - Vente 6.1   : -10  → 160
  + Annulation  : +10  → 170  (vente annulée)
  
  ATTENDU FINAL : 170 sacs ✅
```

### Cohérence de la caisse
```
Vente 6.1 (annulée) : ne compte PAS
Vente 6.2           : +79 000
Vente 6.3 (crédit)  : 0 (pas d'entrée)
Vente 6.4           : +128 000
Règlement crédit    : +50 000
Dépenses manuelles  : -28 500

SOLDE ATTENDU : 79 000 + 128 000 + 50 000 - 28 500 = 228 500 FCFA ✅
```

### Cohérence des crédits clients
```
Ibrahima Sow :
  Vente 6.3 : +80 000
  Règlement : -50 000
  
  SOLDE ATTENDU : 30 000 FCFA ✅
```

---

## Problèmes courants et solutions

| Problème | Cause probable | Solution |
|---|---|---|
| "Stock insuffisant" à la vente | Quantité demandée > stock dispo | Vérifier le stock du produit avant |
| Toast d'erreur "401 Unauthorized" | Token JWT expiré | Se déconnecter et se reconnecter |
| La cloche ne se rafraîchit pas | Délai de 2 min entre rafraîchissements | Patienter ou rafraîchir la page |
| Vente non visible dans la caisse | Mode paiement = Crédit | Normal — le crédit n'alimente pas la caisse |
| Total de la caisse incorrect | Dépense saisie en "Entrée" | Vérifier le type (entrée/sortie) |
