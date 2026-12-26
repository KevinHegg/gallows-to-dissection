/* Case files: single cases, one sheet per screen.
   The words of each file are written here, in FILES. Facts on a cover, clippings and transcriptions
   are read from data/site-data.js by ID, so they follow the comprehensive master.
   Every quotation must be copied from the page it cites. See README, "Case files". */
(function () {
  'use strict';
  var D = window.GTD_DATA || { executions: [], articles: [] };
  var CUTOFF = 1948;
  var exById = {}, artById = {};
  D.executions.forEach(function (e) { exById[e.id] = e; });
  D.articles.forEach(function (a) { artById[a.id] = a; });

  var PLANET = 'Richmond Planet, August 28, 1897, page 1';
  var HEGG = 'Kevin Hegg, \u201cUneven Justice\u201d';

  var FILES = [
    {
      id: 'law', title: 'The law', when: '1884',
      pages: [
        { t: 'cover', title: 'The law', lines: ['Virginia, 1884'],
          lead: 'How the state came to own the bodies of the people it executed.' },
        { t: 'text', h: 'A supply of bodies', p: [
          'In the nineteenth century a medical school needed corpses to teach anatomy, and almost no one gave a body willingly. Virginia\u2019s schools bought from grave robbers. The graves they opened were mostly those of Black Richmonders and the poor.',
          'In 1884 the General Assembly answered the anger at grave robbing with a law. It gave the anatomy professors a lawful supply: the dead whom no one claimed, and the bodies of the executed. It took away the family\u2019s right to object.' ] },
        { t: 'pic', img: 'img/acts-1884-chapter-48.jpg', iw: 584, ih: 406,
          alt: 'Printed text of Chapter 48 of the Virginia Acts of 1883-84.',
          cap: '\u201cAn ACT to promote Medical Science, and to protect Graves and Cemeteries from desecration.\u201d In force January 28, 1884.',
          src: 'Acts of Assembly, 1883\u201384, chapter 48.' },
        { t: 'text', h: 'Two more laws', p: [
          'In 1894 Virginia made attempted rape a capital crime. Every person in the 1880–1948 register executed on an attempted rape charge was Black.',
          'In 1908 a new law let a family claim its dead. The family had to learn the date and pay to bring the body home.' ] },
        { t: 'stats', h: 'What it came to',
          after: 'The case files draw on newspapers, court opinions and death records.' }
      ]
    },
    {
      "id": "robinson",
      "title": "Henry Robinson",
      "when": "1895",
      "pages": [
        {
          "t": "cover",
          "kicker": "Case file",
          "title": "Henry Robinson",
          "lines": [
            "Convicted in Clarke County, July 1895",
            "Pardoned January 1898",
            "Not executed"
          ],
          "lead": "A mob came for him with dynamite. The jury held back its verdict, and his lawyers gave up his appeal. Two and a half years later the governor pardoned him."
        },
        {
          "t": "text",
          "h": "The accusation",
          "p": [
            "Henry Robinson was a Black farm worker near Berryville. On June 22, 1895, a man attacked a farmer’s daughter. She was badly hurt. Robinson was arrested, and people threatened to lynch him.",
            "She identified him at the first hearing. He said that he had been somewhere else. The Richmond Dispatch called the evidence almost entirely circumstantial.",
            "Virginia had made attempted rape a capital crime the year before."
          ],
          "src": "Alexandria Gazette, June 25, 1895, p. 2 · Staunton Spectator, July 3, p. 3 · Richmond Dispatch, July 7, p. 8 (computer-read text, not yet compared with the page)",
          "art": "A0982"
        },
        {
          "t": "text",
          "h": "The night of July 7",
          "p": [
            "The trial had begun when about a hundred men came for him. They were armed and disguised. They carried dynamite and threatened to blow up the jail.",
            "The mayor met them outside town and read them the riot act. They left, but said openly that they would come back and lynch Robinson if the jury failed to convict him.",
            "Guards and members of the mob exchanged shots in the streets."
          ],
          "src": "Richmond Dispatch, July 9, 1895, p. 3 (computer-read text, not yet compared with the page)",
          "art": "A0983"
        },
        {
          "t": "text",
          "h": "The trial goes on",
          "p": [
            "Court met the next day. Defense witnesses supported his alibi, and Robinson denied the charge.",
            "The jurors lived in the county that the mob had come from. By then the mob had said openly what it would do if they did not convict him.",
            "Thirty-six soldiers from Charlottesville arrived that evening to guard the jail."
          ],
          "src": "Richmond Dispatch, July 9, 1895, p. 3 (computer-read text, not yet compared with the page)",
          "art": "A0983"
        },
        {
          "t": "text",
          "h": "The verdict is held back",
          "p": [
            "The case went to the jury late on July 9. The jurors had agreed by the next morning, but no verdict was announced.",
            "Two Richmond papers gave the same reason. The jurors feared trouble from a mob. They waited until late in the afternoon, just before the sheriff could put Robinson on a train.",
            "The verdict was guilty, with fourteen years in prison. The judge refused a new trial. People in Berryville were unhappy that he would not hang."
          ],
          "src": "Richmond Dispatch, July 11, 1895, p. 2 · The Times, July 11, p. 3 (computer-read text, not yet compared with the page)",
          "art": "A0985"
        },
        {
          "t": "text",
          "h": "The appeal is given up",
          "p": [
            "The judge had given Robinson’s lawyers thirty days to prepare an appeal. On July 13 they told the court that they would not go on.",
            "The Richmond Planet explained why. A new trial would take place in the same county, and their client might be lynched."
          ],
          "src": "Richmond Dispatch, July 16, 1895, p. 3 · Richmond Planet, July 20, p. 2 (computer-read text, not yet compared with the page)",
          "art": "A0987"
        },
        {
          "t": "text",
          "h": "A visit from John Mitchell Jr.",
          "p": [
            "John Mitchell Jr., the editor of the Planet, took a train to Charlottesville with his camera. He photographed Robinson against the stone wall of the jail.",
            "Robinson told him that he had been harvesting and knew nothing about the crime. His parents were Scott and Diana Robinson. He had two brothers and three sisters.",
            "Mitchell wrote that the jury had seemed afraid to give a verdict. The lawyers believed that Robinson would be safer in prison than out of it."
          ],
          "src": "Richmond Planet, July 27, 1895, p. 1 (computer-read text, not yet compared with the page)",
          "art": "A0988"
        },
        {
          "t": "doc",
          "h": "The pardon",
          "before": "James Hoge Tyler became governor on January 1, 1898. He pardoned Robinson a week later.",
          "img": "clips/1898-01-10-robinson-sn85025007-p2.png",
          "iw": 737,
          "ih": 166,
          "alt": "Newspaper item on the pardon of Henry Robinson. The transcription follows.",
          "lines": [
            "Governor Tyler has pardoned Henry Robinson, of Clarke county, sent to the penitentiary in 1895, to serve a term of fourteen years for criminal assault."
          ],
          "src": "Alexandria Gazette, January 10, 1898, page 2.",
          "art": "A0980"
        },
        {
          "t": "text",
          "h": "What the jurors said",
          "p": [
            "The prosecutor and most of the jurors said that Robinson had not had a fair trial, because of the excitement in the county. The Times reported this on the morning after the pardon.",
            "The Dispatch said that the judge and both prosecutors supported the pardon. The petition said that public feeling had been so strong that he was not given justice."
          ],
          "src": "The Times, January 9, 1898, p. 2 · Richmond Dispatch, January 9, 1898, p. 1 (computer-read text, not yet compared with the page)",
          "art": "A0991"
        },
        {
          "t": "doc",
          "h": "An innocent man",
          "before": "In March 1900 a mob at Emporia lynched two men. One of them had asked for time to prove his innocence. The Times answered with the story of Henry Robinson. It spells his name Robertson.",
          "img": "clips/1900-03-25-robertson-sn85034438-p4.png",
          "iw": 743,
          "ih": 573,
          "alt": "Newspaper editorial about Henry Robertson. The transcription follows.",
          "lines": [
            "Robertson was protected from the mob, which, by the way, had already formed, was regularly tried and convicted, and sentenced to fourteen years in the penitentiary. A little more than three years after that time some citizens of Berryville discovered that the convict was innocent, and a petition for his pardon was numerously signed and sent to Richmond, and one of the first acts of Governor Tyler after he was inaugurated was to pardon Henry Robertson, an innocent man, who had been saved from the mob."
          ],
          "src": "The Times (Richmond), March 25, 1900, page 4.",
          "art": "A0981"
        },
        {
          "t": "text",
          "h": "What the mob changed",
          "p": [
            "The soldiers saved his life. They could not give him a fair trial.",
            "The jury: it held back its verdict out of fear. The appeal: his lawyers gave it up because a new trial could get him killed. His freedom: he spent about two and a half years in prison.",
            "He was cleared because the people who had convicted him said so. Twenty months later the same governor refused to delay the hanging of Noah Finley, whose jury had also worked under the threat of a mob."
          ],
          "src": "Compare the case file of Noah Finley, Pulaski County, 1899."
        },
        {
          "t": "end",
          "h": "What is not known",
          "p": [
            "The petition and the letters behind the pardon have not been read. They may be at the Library of Virginia.",
            "Nothing read so far says who attacked the farmer’s daughter, or what became of Robinson after his release.",
            "Mitchell’s photograph should be on page 1 of the Planet for July 27, 1895. The page image was not available when this was written."
          ],
          "credit": "This essay is built from the Alexandria Gazette, the Richmond Dispatch, the Richmond Planet, the Staunton Spectator and The Times, 1895 to 1900. Where the source line says so, the report was read as computer text and is described, not quoted."
        }
      ]
    },
    {
      id: 'hopkins', title: 'Morris Hopkins', when: '1895', eid: 'anat-18950424-unknown-01',
      pages: [
        { t: 'cover', eid: 'anat-18950424-unknown-01',
          lead: 'His father drove in from the country with a wagon to bring him home. The Board\u2019s secretary refused him.' },
        { t: 'text', h: 'The request', p: [
          'Morris Hopkins was hanged in Henrico County on Wednesday, April 24, 1895, for murder.',
          'He had asked that his body go to his father, to be buried beside his sister Julia.' ],
          src: 'Richmond Dispatch, April 26, 1895, page 2; Richmond Planet, May 4, 1895, page 1.' },
        { t: 'clip', h: 'The wagon', art: 'A0037', read: true,
          before: 'The Richmond Planet, the city\u2019s Black weekly, described what happened at the jail.' },
        { t: 'clip', h: 'The secretary\u2019s explanation', art: 'A0033', read: true,
          before: 'His father drove home without him. That night a reporter for the Richmond Dispatch found the secretary of the Board.' },
        { t: 'clip', h: 'His mother', art: 'A0036', read: true,
          before: 'The Planet spoke with his mother.' },
        { t: 'clip', h: 'A white daily objects', art: 'A0034', read: true,
          before: 'Two days after the hanging the Richmond Dispatch took the family\u2019s side.' },
        { t: 'clip', h: 'A law that should be modified', art: 'A0035', read: true,
          before: 'The Staunton Vindicator followed a week later.',
          note: 'The Vindicator has the body going to the University of Virginia. The Richmond papers have it taken for the Medical College.' },
        { t: 'clip', h: 'The press keeps at it', art: 'A0042', read: true,
          before: 'By May 10 the Dispatch could say that the Virginia press was denouncing the law, and that this case was the reason.' },
        { t: 'clip', h: 'A bill', art: 'A0046', read: true,
          before: 'In December a delegate brought it to the General Assembly.',
          note: 'No sign that the bill became law has been found. The Board went on taking bodies from families for twelve more years.' },
        { t: 'end', h: 'What is not known', eid: 'anat-18950424-unknown-01',
          p: ['No source found so far says what was done with Morris Hopkins\u2019s body at the college, or where his remains lie.'],
          credit: 'This essay is built from the Richmond Dispatch, the Richmond Planet and the Staunton Vindicator, April to December 1895.' }
      ]
    },
    {
      id: 'marable', title: 'Solomon Marable', when: '1896', eid: 'anat-18960703-51147-01',
      pages: [
        { t: 'cover', eid: 'anat-18960703-51147-01',
          fate: 'Two medical colleges held his body. On the fourth day he was buried in North Carolina, with his wife at the grave.',
          lead: 'An editor promised him that his body would go to his wife. Keeping the promise took four days.' },
        { t: 'pic', img: 'img/planet-1896-07-11-marable.jpg', iw: 526, ih: 704,
          alt: 'Newspaper halftone portrait of a man.',
          cap: 'Solomon Marable. The Planet printed the photograph on its front page.',
          src: 'Richmond Planet, July 11, 1896, page 1.', art: 'A0335' },
        { t: 'text', h: 'The charge', p: [
          'Solomon Marable was hanged at Farmville on July 3, 1896, for the murder of Lucy Pollard.',
          'He said to the end that another man had killed her, and that the women accused with him were innocent.' ] },
        { t: 'quote', h: 'His dying declaration',
          q: ['There is but one thing that worries me, that I should have to die while the man that killed Mrs Pollard should go free. David James Thompson killed Mrs. Pollard and got me in this scrape. Thompson got the money. The women are innocent.'],
          src: 'Richmond Planet, July 11, 1896, page 1.', art: 'A0335' },
        { t: 'doc', h: 'His last request',
          before: 'Before the hanging he spoke with John Mitchell, Jr., the editor of the Richmond Planet.',
          img: 'img/cases/marable-1896-07-11-last-request.jpg', iw: 720, ih: 369,
          alt: 'Newspaper column headed His Last Request. The transcription follows.',
          lines: [
            { hd: 'His Last Request.' },
            'I received a letter from my wife. She wants my body sent to her. I would like to have it sent to her.\u201d Editor Mitchell promised that as far as he was able he would have it done. This seemed to relieve Marable. He had once before made a similar request;\u2014that his body be sent to his wife in North Carolina.' ],
          src: 'Richmond Planet, July 11, 1896, page 1.', art: 'A0335' },
        { t: 'text', h: 'The Board\u2019s claim', p: [
          'Dr. William P. Matthews, the secretary of the Anatomical Board, had already demanded the body. Behind the courthouse the judge and the sheriff went over the law. They decided the Board must have an agent on the ground and guarantee the expenses before it could take possession. Otherwise the sheriff would give the body to Marable\u2019s friends.',
          'An agent was found. A Farmville undertaker boxed the body and shipped it to Richmond, to the University College of Medicine. Mitchell and the Richmond funeral director W. S. Selden rode the same train.' ],
          src: 'Richmond Planet, July 11, 1896, page 1.', art: 'A0335' },
        { t: 'clip', h: 'The four o\u2019clock train', art: 'A0049', read: true,
          before: 'The Times of Richmond reported the shipment the next morning.' },
        { t: 'pic', img: 'img/planet-1896-08-08-depot.jpg', iw: 579, ih: 698,
          alt: 'Newspaper line drawing of a railroad depot platform with a long box on it and men standing near.',
          cap: '\u201cMarable\u2019s Body at the Depot \u2026 The long box contains the remains. Drawn by Editor Mitchell from a photograph taken by himself on the spot.\u201d',
          src: 'Richmond Planet, August 8, 1896.' },
        { t: 'doc', h: 'The order to deliver',
          before: 'On Saturday, July 4, Mitchell and a delegation of Black ministers called on Dr. Hunter McGuire, the president of the University College of Medicine, and asked for the body.',
          img: 'img/cases/marable-1896-07-11-order.jpg', iw: 720, ih: 459,
          alt: 'Newspaper column headed The Order to Deliver, printing a short note. The transcription follows.',
          lines: [
            { hd: 'The Order to Deliver.' },
            '\u201cWell, I can control it then,\u201d he replied. He wrote a note, the substance of which was as follows:',
            'Richmond, Va., July 4, 1896. Demonstrator in Anatomy, U. C. of M.',
            'Please deliver to Mr. John Mitchell and others the body of Marable.',
            { sig: 'Hunter McGuire, President U. C. M.' } ],
          src: 'Richmond Planet, July 11, 1896, page 1.', art: 'A0335' },
        { t: 'doc', h: 'Arrested again',
          before: 'Selden took the body to his undertaking rooms. Later that day Dr. Matthews met Mitchell in the street.',
          img: 'img/cases/marable-1896-07-11-arrest.jpg', iw: 720, ih: 540,
          alt: 'Two newspaper passages, headed Would Arrest Them and Marable Again Arrested. The transcription follows.',
          lines: [
            { hd: 'Would Arrest Them.' },
            '\u201cI am going to have you and Selden arrested for abducting the body.\u201d said Dr. Matthews. \u201cAll right, sir, Go ahead!\u201d was the editor\u2019s quiet response as he drove to the establishment of Selden, where a crowd had gathered',
            { hd: 'Marable Again Arrested.' },
            'They had again arrested Solomon Marable. This time, they had to take his body by force, Selden refusing to deliver it.' ],
          note: 'Matthews swore out a warrant, and Mitchell was bailed at the police station. The body was carried to the Medical College of Virginia.',
          src: 'Richmond Planet, July 11, 1896, page 1.', art: 'A0335' },
        { t: 'pic', img: 'img/planet-1896-08-01-holmes-baker.jpg', iw: 781, ih: 508,
          alt: 'Newspaper line drawing of a group of men at night outside a building, one holding a lantern.',
          cap: '\u201cRev. J. H. Holmes calling upon Chris Baker to give up the body of Marable.\u201d That night Matthews gave way and wrote an order for the body. The party drove to the college near midnight.',
          src: 'Richmond Planet, August 1, 1896.' },
        { t: 'pic', img: 'img/planet-1896-08-01-dissecting-room.jpg', iw: 819, ih: 1228,
          alt: 'Newspaper front page with a line drawing of a room in which two men stand beside a barrel. A third figure is partly inside the barrel.',
          cap: '\u201cScene in the Dissecting Room.\u201d The Planet\u2019s caption names Chris Baker, the funeral director W. S. Selden, and \u201cthe man partly in the barrel\u201d as Solomon Marable.',
          src: 'Richmond Planet, August 1, 1896.' },
        { t: 'doc', h: 'What Mitchell saw',
          before: 'Mitchell went into the dissecting room.',
          img: 'img/cases/marable-1896-07-11-barrel.jpg', iw: 720, ih: 486,
          alt: 'Newspaper paragraph. The transcription follows.',
          lines: [
            'Directly in front of him was the box and the coffin in which that afternoon Solomon Marable\u2019s remains had rested. Looking a few feet further was the naked body of a man extending from a barrel into which it had been forced. Every rag of clothes had been cast aside. The barrel had been placed on its side and vain efforts had been made to pull him out of it, but his doubled-up limbs rendered the task hopeless. He had been salted down and on the floor was a large quantity of it, mixed with blood.' ],
          src: 'Richmond Planet, July 11, 1896, page 1.', art: 'A0335' },
        { t: 'doc', h: 'Sunday morning',
          img: 'img/cases/marable-1896-07-11-wounds.jpg', iw: 720, ih: 668,
          alt: 'Two newspaper passages, the second under the heading Punturing the Dead Man. The transcription follows.',
          lines: [
            'In the morning Funeral Director Selden secure the body and carried it back to his undertaking rooms at 1308 E. Leigh St. The barrel had to be knocked to pieces in order to get the body out. Chris. Baker said he would not be able to get it in the coffin again. It had swollen considerably.',
            { hd: 'Punturing the Dead Man' },
            'An incision had been made in the throat, the artery severed and the body punctured in more than a dozen places. A surgeon\u2019s knife blade was found in Marable\u2019s neck. It seemed to have been done with a view to making embalming difficult, and to make it so that the railroad company would not receive it for shipment.' ],
          note: 'Spelling as printed. The last sentence is the Planet\u2019s belief about why it was done.',
          src: 'Richmond Planet, July 11, 1896, page 1.', art: 'A0335' },
        { t: 'clip', h: 'What the daily paper printed', art: 'A0052', read: true,
          before: 'The Richmond Dispatch told the same four days this way.' },
        { t: 'doc', h: 'Stovall, North Carolina',
          before: 'Selden left Richmond with the coffin on Sunday afternoon. On Monday the police court dismissed the charges against him and Mitchell. At Stovall the grave was half dug at the usual burying ground when a Mr. Stovall stopped it. A second burying ground was refused. An old white man offered a place on one of his farms, then came back to say his wife would not allow it.',
          img: 'img/cases/marable-1896-07-11-place.jpg', iw: 720, ih: 238,
          alt: 'Newspaper paragraph headed A Place Secured. The transcription follows.',
          lines: [
            { hd: 'A Place Secured,' },
            'In a few minutes, afterwards, the news reached them that they had succeeded in getting a place to bury the body, at a Mr. J. S. Cox (white) about three miles from the station.' ],
          src: 'Richmond Planet, July 11, 1896, page 1.', art: 'A0335' },
        { t: 'doc', h: 'The burial',
          img: 'img/cases/marable-1896-07-11-widow.jpg', iw: 720, ih: 474,
          alt: 'Newspaper column headed Sent for the Widow. The transcription follows.',
          lines: [
            { hd: 'Sent for the Widow.' },
            'The widow was not at the place for she did not know where her poor husband would be buried. She was sent for and was found about two miles from the place.',
            'She was brought in a cart with two sisters, and her child accompanied her with several other friends. The body was then taken from the house of Mr. Cox and carried about 400 yards to the grave. There was a large attendance, considering the rain continued to fall.' ],
          src: 'Richmond Planet, July 11, 1896, page 4.', art: 'A0615' },
        { t: 'quote', h: 'At the grave',
          q: ['The widow shed tears and thanked the people of Virginia for their kindness toward her and may God bless John Mitchell, Jr.'],
          after: 'Selden had brought her five dollars from Mitchell. She received her husband because an editor with money, lawyers, ministers and a printing press made it his business.',
          src: 'Richmond Planet, July 11, 1896, page 4.', art: 'A0615' },
        { t: 'end', h: 'What is not known', eid: 'anat-18960703-51147-01',
          p: ['The Planet puts the grave on the land of J. S. Cox, about three miles from Stovall station. Nothing has been done yet to find it.'],
          credit: 'This essay follows the account John Mitchell, Jr. printed in the Richmond Planet on July 11, 1896.' }
      ]
    },
    {
      id: 'williams', title: 'Charles Williams', when: '1897', eid: 'anat-18970106-51710-02',
      pages: [
        { t: 'cover', eid: 'anat-18970106-51710-02',
          fate: 'The Board gave up its claim. His mother took him home to Princess Anne County.',
          lead: 'His mother asked for his body months before the hanging, and the Board agreed. Grave robbers came looking for him anyway.' },
        { t: 'text', h: 'The sentence', p: [
          'Charles Williams was convicted in Norfolk of the murder of George Bess. The Supreme Court of Appeals of Virginia decided his appeal on September 24, 1896.',
          'By October the hanging was set for December 4.' ],
          src: 'Williams v. Commonwealth, 93 Va. 769 (1896); Richmond Dispatch, October 16, 1896, page 8.' },
        { t: 'clip', h: 'A mother writes to the sergeant', art: 'A0057', read: true,
          before: 'His mother wrote from Princess Anne County to the officer who would hang him.' },
        { t: 'clip', h: 'The Board gives way', art: 'A0059', read: true,
          before: 'Before the month was out an answer came from Richmond.' },
        { t: 'text', h: 'The hanging', p: [
          'The date was put off. On the morning of January 5, 1897, Williams and William Downing were hanged together in the yard of the Norfolk city jail.',
          'A doctor from a Richmond college had come for Downing\u2019s body.' ],
          src: 'The Norfolk Virginian, January 6, 1897, page 6.', art: 'A0061' },
        { t: 'clip', h: 'Two bodies', art: 'A0061', read: true,
          before: 'The Norfolk paper reported what became of each man.' },
        { t: 'clip', h: 'The grave robbers', art: 'A0062', read: true,
          before: 'Within a week men were opening graves to find him.' },
        { t: 'end', h: 'What is not known', eid: 'anat-18970106-51710-02',
          p: ['The Alexandria Gazette does not say whether the men found his grave.',
              'One search result, not yet read, has Williams\u2019s body going to the Board. The Norfolk Virginian, which printed the funeral, says his mother took it.'],
          credit: 'This essay is built from the Richmond Dispatch, the Norfolk Virginian and the Alexandria Gazette, October 1896 to January 1897.' }
      ]
    },
    {
      id: 'fife', title: 'Joseph Fife', when: '1897', eid: 'anat-18970826-51760-01',
      pages: [
        { t: 'cover', eid: 'anat-18970826-51760-01',
          lead: 'A college gave up its claim to his body in writing. The Board sent the body somewhere else.' },
        { t: 'pic', img: 'img/planet-1897-09-04-fife-father.jpg', iw: 481, ih: 543,
          alt: 'Newspaper halftone of a young man seated and an older man standing beside him.',
          cap: 'Joseph Fife, seated, and his father. John Mitchell, Jr., the editor of the Richmond Planet, took the photograph on August 25, 1897, the day before the hanging. Fife is barefoot.',
          src: 'Richmond Planet, September 4, 1897. Date of the photograph from ' + HEGG + '.' },
        { t: 'text', h: 'The charge', p: [
          'Fife was about nineteen. In July 1897 he was indicted in Richmond for attempted criminal assault, the newspapers\u2019 phrase for attempted rape. The jury took half an hour.',
          'On the day of his arrest, the Norfolk Virginian reported, there were \u201cthreats of lynching\u201d in the city. Fife was sent to jail for safekeeping. Several men went to tell Judge Witt, sick in bed, of their fears, and he called a special grand jury for the morning of July 16.',
          'Virginia had made the attempt a hanging crime only three years before. He was sentenced to hang.' ],
          src: 'Norfolk Virginian, July 16, 1897, page 1; ' + HEGG + ', from the Norfolk Virginian, July 17 and 21, 1897.' },
        { t: 'quote', h: 'Before the hanging',
          before: 'Nearly three weeks before the day, the Planet wrote that a request would be made to the Anatomical Board for his body. Of the law that gave the Board its claim, it said:',
          q: ['\u201ca hideous enactment, and every feeling of nature is against it.\u201d'],
          src: 'Richmond Planet, August 7, 1897, as quoted in ' + HEGG + '. The page has not been read for this essay.' },
        { t: 'doc', h: 'The secretary\u2019s answer', art: 'A0067',
          before: 'His mother and the Rev. S. C. Burrell went to see Dr. William P. Matthews, the secretary of the Board.',
          img: 'img/cases/fife-1897-08-28-usual-action.jpg', iw: 720, ih: 708,
          alt: 'Newspaper column headed Dr. Matthews\u2019 Usual Action. The transcription follows.',
          lines: [
            { hd: 'Dr. Matthews\u2019 Usual Action.' },
            'Dr. William P. Matthews, secretary of the Anatomical Board resorted to the same tactics, which he so unsuccessfully employed in the Solomon Marable case.',
            'He told Rev. S. C. Burrell and Mrs. Fife, who together had called to see him that he could not tell to what college the body would be assigned until near the time for the execution.',
            'When that was ascertained he could call on the college aforesaid and if it would waive its right to the body, the family could have it.',
            'On the 24th inst., he informed Rev Burrell that it would be consigned to the Medical College of Virginia on College and Marshall Sts. According by the kindness of Dr W. Augustus Lee, Rev. Burrell secured the following order:' ],
          src: PLANET + '.' },
        { t: 'doc', h: 'The college gives up its claim', art: 'A0067',
          before: 'Burrell went to the Medical College and came away with this order to the city sergeant. It is dated the day before the hanging.',
          img: 'img/cases/fife-1897-08-28-waiver.jpg', iw: 720, ih: 778,
          alt: 'Newspaper column headed Yielded Up Their Right, printing a letter. The transcription follows.',
          lines: [
            { hd: 'Yielded Up Their Right.' },
            'Claiborne Epps, Esq., Sergeant of City of Richmond,',
            'Dear Sir:\u2014The family of Fife, condemned to be hanged to-morrow, having asked for the privilege of interring the remains, the faculty of the Medical College of Virginia, entitled to the possession of the body after execution (as I am informed) hereby waives its right and authorizes you to deliver it (Fife\u2019s body) to his near relatives.',
            { sig: 'H. H. Levy, M. D., Chairman, Faculty of Medical College of Virginia.' } ],
          src: PLANET + '.' },
        { t: 'pic', img: 'img/planet-1897-08-28-fife-gallows.jpg', iw: 820, ih: 1118,
          alt: 'Newspaper line drawing of a wooden scaffold with four men standing on the platform, one of them under the rope. The printed caption reads Fife on the Gallows.',
          cap: '\u201cFife on the Gallows.\u201d He was hanged in Richmond on the morning of August 26, 1897. The Planet printed this drawing with its report.',
          src: PLANET + '.' },
        { t: 'doc', h: 'At the scaffold', art: 'A0067',
          img: 'img/cases/fife-1897-08-28-sad-news.jpg', iw: 720, ih: 670,
          alt: 'Newspaper column headed The Sad News for a Mother. The transcription follows.',
          lines: [
            { hd: 'The Sad News for a Mother.' },
            'Dr. Matthews was present at the execution, and after having encouraged the family to believe that they would secure the remains deliberately assigned them to the Medical Department of the University of Virginia, where the order in question would become inoperative.',
            'The heart-broken father had to return home, where a distressed mother was already incapacitated by the dreadful calamity which had overtaken her boy, and he dare not tell her the dreadful news which had come so suddenly to him.',
            '[\u2026] He also asked to see his mother. This could not be complied with.' ],
          src: PLANET + '.' },
        { t: 'pic', img: 'img/planet-1897-08-28-fife-drop.jpg', iw: 820, ih: 937,
          alt: 'Newspaper line drawing of the same scaffold. Three men stand on the platform. Below it a hooded figure hangs. The printed caption reads The Drop.',
          cap: '\u201cThe Drop.\u201d The second of the Planet\u2019s drawings.',
          src: PLANET + '.' },
        { t: 'doc', h: 'Three telegrams', art: 'A0067',
          before: 'The body was shipped to Charlottesville. The family and Burrell followed it by wire.',
          img: 'img/cases/fife-1897-08-28-telegrams.jpg', iw: 720, ih: 1499,
          alt: 'Newspaper column printing three short messages. The transcription follows.',
          lines: [
            'Union Station, Charlottesville, Va., August 26th, 1897. To Rev. S. C. Burrell, Corner 3rd and Leigh Sts., Richmond, Va., The body has been released. See Dr. Matthews.',
            { sig: 'Rev R. B. Hardy.' },
            'George Fife, Richmond, Va., See Dr Matthews, Manchester, about body of Joe Fife.',
            { sig: 'W. G. Christian' },
            'Dr. W. G. Christian, University of Virginia, Dear Sir: Have been seen\u2014satisfactory.',
            { sig: 'W. P. Matthews.' } ],
          note: 'The Planet calls W. G. Christian the president of the University of Virginia. It says he would act only on hearing from Matthews, and that Matthews was \u201cvery wrathy\u201d when shown Christian\u2019s telegram.',
          src: PLANET + '.' },
        { t: 'quote', h: 'Too late', art: 'A0067',
          q: ['But it was too late. The expense was too great for Rev. Burrell, and Fife\u2019s parents were penniless, so the struggle had to be given up and Fife\u2019s remains are now in Charlottesville, Virginia.'],
          after: 'The college had given up its claim. The university had released the body. The secretary had at last written his consent. What was left was the cost of bringing a body home, and the family did not have it.',
          src: PLANET + '.' },
        { t: 'clip', h: 'What the daily paper printed', art: 'A0066',
          before: 'The Times of Richmond gave the body one line of its headline.',
          q: 'His Body Was Shipped to the University of Virginia for Medical Purposes.' },
        { t: 'end', h: 'What is not known', eid: 'anat-18970826-51760-01',
          p: ['The Planet\u2019s last word is that his remains were in Charlottesville. No source found so far says what became of them there, or where they lie.'],
          credit: 'This essay follows the Richmond Planet\u2019s account and ' + HEGG + '.' }
      ]
    },
    {
      "id": "finley",
      "title": "Noah Finley",
      "when": "1899",
      "eid": "anat-18990915-51155-01",
      "pages": [
        {
          "t": "cover",
          "eid": "anat-18990915-51155-01",
          "lead": "He robbed a man at gunpoint. He was indicted and tried in one day and condemned the next, while people talked of lynching him."
        },
        {
          "t": "text",
          "h": "The robbery",
          "p": [
            "At the start of August 1899, Noah Finley stopped James H. Darst, a merchant, near his home in Dublin, Pulaski County. He took Darst’s watch at gunpoint and shot at him. Darst was not hit.",
            "Finley was caught at Radford a few hours later and jailed at Christiansburg. The Richmond Dispatch said that he confessed.",
            "Darst thought that Finley would have been in danger if he had been caught in Dublin that night."
          ],
          "src": "Richmond Dispatch, August 4, 1899, p. 2 (computer-read text, not yet compared with the page)",
          "art": "A0968"
        },
        {
          "t": "text",
          "h": "Before the trial",
          "p": [
            "A special grand jury was called for the next Monday. The Dispatch wrote that people in the county expected the death penalty and wanted it soon.",
            "The law gave the jury a choice. Robbery with a gun meant death, or eight to eighteen years in prison."
          ],
          "src": "Richmond Dispatch, August 6, 1899, p. 11 · The Times, September 2, 1899, p. 4 (computer-read text, not yet compared with the page)",
          "art": "A0969"
        },
        {
          "t": "text",
          "h": "One day in court",
          "p": [
            "On Monday, August 7, Finley was indicted, brought to trial and pleaded guilty. His two lawyers asked only for mercy. The prosecutors asked for death.",
            "He had to be guarded closely against a lynching. The case went to the jury in the afternoon, but the jurors could not agree. The judge sent them away for the night.",
            "The Dispatch reported strong talk of lynching if they chose prison. The Times thought that if the jury did not hang Finley, the people probably would."
          ],
          "src": "Richmond Dispatch, August 8, 1899, p. 7 · The Times, August 8, p. 5 (computer-read text, not yet compared with the page)",
          "art": "A0970"
        },
        {
          "t": "doc",
          "h": "A warning to the jury",
          "before": "The next morning the jury gave its verdict. This report, or one like it, ran in at least five papers.",
          "img": "clips/1899-08-10-finley-sn95079154-p4.png",
          "iw": 721,
          "ih": 621,
          "alt": "Newspaper report from Pulaski dated August 8, 1899. The transcription follows.",
          "lines": [
            "Pulaski, Va., August 8.—Noah Finley, the negro who robbed and attempted to kill Major Darst at Dublin, a few days ago, was sentenced today to be hanged September 14.",
            "The jury was out fifteen hours. It was reported that they could not reach an agreement. A party of citizens notified them that if a verdict was not rendered by 10 o’clock this morning the negro would be lynched. The verdict was brought in promptly at the specified time."
          ],
          "src": "Tazewell Republican, August 10, 1899, page 4.",
          "art": "A0966"
        },
        {
          "t": "text",
          "h": "The prosecutor denies it",
          "p": [
            "Commonwealth’s Attorney John S. Draper said that the story was untrue. The jury had been guarded the whole time, he said, and gave its verdict at about eleven. Five jurors were angry at the claim. The sheriff also denied it.",
            "The same page of the Dispatch carried a second report. It said people believed that Finley would have been lynched without a death verdict. Eleven jurors had wanted to hang him from the start. One held out for eighteen years in prison until the second day.",
            "So the warning is disputed. The threat around the courthouse is not."
          ],
          "src": "Richmond Dispatch, August 10, 1899, p. 5, and August 13, p. 4 (computer-read text, not yet compared with the page)",
          "art": "A0973"
        },
        {
          "t": "doc",
          "h": "What the jury was told",
          "before": "Five weeks after the denial, a report on the hanging still said that the jury had been under pressure.",
          "img": "clips/1899-09-15-finley-sn85025007-p2.png",
          "iw": 750,
          "ih": 569,
          "alt": "Part of a newspaper report on the hanging of Noah Finley. The transcription follows.",
          "lines": [
            "He was tried at Pulaski. Only the assurance that the law would act promptly restrained the citizens when Finley was brought to Pulaski. The jury was slow in reaching a verdict, and they were given to understand that if they did not hang Finley the mob would. Since then considerable pressure has been brought to bear on the governor to respite the negro. He refused yesterday to interfere on the ground that the trial was fair, the verdict according to law, and that not one mitigating circumstance had been made known to [him]."
          ],
          "src": "Alexandria Gazette, September 15, 1899, page 2.",
          "art": "A0967"
        },
        {
          "t": "text",
          "h": "Others had more time",
          "p": [
            "The Pulaski News-Review compared Finley with other men accused in the county. They had been given delays and appeals, and lighter sentences. Two accused murderers, out on bail, came to watch his trial.",
            "The paper said that a man tried right after a crime will be punished more harshly than one tried later. It said that Finley should not be made a scapegoat.",
            "The Times of Richmond reprinted this and asked Governor Tyler to consider mercy."
          ],
          "src": "The Times, September 2, 1899, p. 4 (computer-read text, not yet compared with the page)",
          "art": "A0976"
        },
        {
          "t": "text",
          "h": "The governor refuses",
          "p": [
            "White citizens of Pulaski wrote to the governor and asked for a delay of thirty or sixty days. One thought that every juror, the judge and the prosecutor would sign a request for life in prison.",
            "Governor Tyler refused. He said that the jurors had sworn that they were unbiased, and that he saw no reason for mercy.",
            "Twenty months earlier Tyler had pardoned Henry Robinson of Clarke County. In that case most of the jurors had said that the county’s excitement made the trial unfair."
          ],
          "src": "Richmond Dispatch, September 14, 1899, p. 8, and September 15, p. 5 (computer-read text, not yet compared with the page)",
          "art": "A0978"
        },
        {
          "t": "clip",
          "h": "The hanging",
          "art": "A0690",
          "read": true,
          "before": "Finley was hanged at Pulaski on September 15, 1899. The Dispatch described his death and what was done with his body."
        },
        {
          "t": "text",
          "h": "The Planet asks a question",
          "p": [
            "The Richmond Planet called the hanging judicial murder. It said that the jury had been coerced, and that people had openly said a mob would hang him if the law did not.",
            "It asked whether a white man would have been hanged for the same crime."
          ],
          "src": "Richmond Planet, September 23, 1899, p. 4 (computer-read text, not yet compared with the page)",
          "art": "A0979"
        },
        {
          "t": "text",
          "h": "What the mob changed",
          "p": [
            "Time: he was tried within a week of the robbery, on the day that he was indicted. The trial: he was guarded against a lynching while his lawyers asked for mercy. The jury: one man held out for prison while people outside talked of a lynching.",
            "Clemency: the governor said that the trial had been fair, and did not mention the mob in the reasons that the papers printed.",
            "Finley said that he was guilty. What the mob put in doubt is whether he had a fair hearing on his sentence."
          ],
          "src": "Drawn from the reports in this file."
        },
        {
          "t": "end",
          "h": "What is not known",
          "eid": "anat-18990915-51155-01",
          "p": [
            "The court’s own record of the trial has not been read. Nothing read so far explains why the twelfth juror changed his vote.",
            "The Clinch Valley News printed a statement, signed with Finley’s name, that describes other robberies and violence. It is in the full record.",
            "The letters to Governor Tyler have not been read. They may be at the Library of Virginia. No source found so far confirms that the college received his body, or says where his remains are."
          ],
          "credit": "This story is built from six newspapers, August and September 1899. Where the source line says so, the report was read as computer text and is described, not quoted."
        }
      ]
    },
    {
      id: 'watts', title: 'Walter W. Watts', when: '1900',
      pages: [
        { t: 'cover', title: 'Walter W. Watts', lines: ['Lynched at Newport News, January 1900', 'Not executed by the state'],
          lead: 'A mob killed him. The county would have had to bury him, so the Board claimed him. A medical class had begun dissecting him when his father sent for the body.' },
        { t: 'text', h: 'A lynching, not a hanging', p: [
          'Walter W. Watts was a white man. The Richmond Dispatch called him \u201cthe Roanoke man.\u201d A mob lynched him at Newport News in the first week of January 1900.',
          'He was not executed by the state. This essay appears here because of how the Board came to have his body.' ],
          src: 'Richmond Dispatch, January 9, 1900, page 6. His race is as listed in Brundage\u2019s inventory of Virginia lynchings, in Kevin Hegg\u2019s list.' },
        { t: 'doc', h: 'Shipped to the college',
          before: 'When his father learned how he had died, he would not take the body.',
          img: 'clips/1900-01-09-watts-sn85038614-p6.png', iw: 760, ih: 765,
          alt: 'Newspaper report headed Body of Watts Here. The transcription follows.',
          lines: [
            { hd: 'Body of Watts Here.' },
            { hd: 'It Was Shipped to the Medical College of Virginia.' },
            'The body of Walter W. Watts, the Roanoke man who was lynched at Newport News last week, is now at the Medical College of Virginia, whither it was shipped Saturday. It arrived too late for admission to the college Saturday, and remained in the express office Sunday.',
            'Under the law providing for furnishing the State Anatomical Board with subjects for vivisection in the various medical colleges, the bodies of all prisoners who die while in the custody of the State, are subjects. It sometimes happens, however, that the bodies are turned over to friends of the deceased, but inasmuch as Watts\u2019s father declined to receive the remains of his son, after learning the cause and manner of his death, the body was shipped here. It has not yet been determined what disposition will be made of the body.' ],
          src: 'Richmond Dispatch, January 9, 1900, page 6.', art: 'A0088' },
        { t: 'text', h: 'How the law reached him', p: [
          'The anatomy law gave the Board the bodies the public would otherwise have to bury. With his father refusing, the burial fell to the county, and so the Board had a claim.',
          'It made no difference that he had been killed by a mob.' ],
          src: 'Richmond Dispatch, January 20, 1900, page 6.', art: 'A0638' },
        { t: 'doc', h: 'Claimed from the dissecting table',
          before: 'Two weeks after the lynching his father sent for him.',
          img: 'clips/1900-01-20-watts-sn85038614-p6.png', iw: 760, ih: 1398,
          alt: 'Newspaper report headed To Be Buried by His Father. The transcription follows.',
          lines: [
            { hd: 'To Be Buried by His Father.' },
            { hd: 'Body of Young Watts Claimed from the Dissecting Table.' },
            'The body of young W. W. Watts, who was lynched at Newport News a few days ago, has at last been claimed by his father, and will be interred by him.',
            'The father refused to take charge of the remains when informed that his son had been lynched. Their interment, therefore, devolved upon the county authorities. The body was claimed by the State Anatomical Board, under the law which provides that the bodies of paupers and prisoners shall be surrendered to the board to be turned over to medical colleges for dissection. The law applied to Watts\u2019s body because of the county\u2019s having to bury him.',
            'The body was brought to the Medical College of Virginia, in this city, a day or two after the lynching. The third-year\u2019s class had begun dissecting it. Yesterday a representative of the father, who lives in Lynchburg, called on Dr. Clifton M. Miller, the secretary of the Anatomical Board, and asked the surrender of the body. It is presumed this was readily granted, though Dr. Miller declined to discuss the matter.',
            'At any rate, the students at the Medical College of Virginia say an undertaker came to the institution yesterday and took the body off to prepare it for burial. Mr. Richardson, of the undertaking firm of Richardson & Chappell, declined to discuss the subject when approached last night, though admitting that the body was then in his morgue.',
            'It was learned, however, that the body will, perhaps, be taken to Lynchburg this morning. The body was secured for the father by a friend in this city.' ],
          src: 'Richmond Dispatch, January 20, 1900, page 6.', art: 'A0638' },
        { t: 'end', h: 'What is not known',
          p: ['The Dispatch expected the body to go to Lynchburg the next morning. Later papers say it was sent there for burial; those reports have not been read against the page for this essay.',
              'Nothing read so far says how far the dissection had gone.'],
          credit: 'This essay is built from two reports in the Richmond Dispatch, January 9 and 20, 1900.' }
      ]
    },
    {
      id: 'mooring', title: 'James Mooring Jr.', when: '1943', eid: 'anat-19430319-51710-01',
      pages: [
        { t: 'cover', eid: 'anat-19430319-51710-01',
          fate: 'The body went to the State Anatomical Board. The record does not name a school.',
          lead: 'This file is one sheet of paper: his death certificate. Where an undertaker would sign, there is a rubber stamp.' },
        { t: 'text', h: 'One sheet of paper', p: [
          'No newspaper report of James Mooring\u2019s trial or death has been read for this site. A search of the Library of Congress\u2019s newspapers for 1942 and 1943 found none.',
          'What this site holds is his death certificate. The doctor who signed it dated it March 19, 1943, the day of the execution.',
          'The next pages show the form whole, and then three parts of it.' ] },
        { t: 'pic', img: 'img/certs/1943-03-19-mooring.jpg', iw: 1300, ih: 1124,
          alt: 'A Virginia certificate of death, a printed form filled in by hand. The next three pages show parts of it and type out what they say.',
          cap: 'Certificate of death for James Mooring Jr., Commonwealth of Virginia, 1943.',
          src: 'Virginia Department of Health, certificate of death for James Mooring Jr., state file no. 5434, 1943. Located by Kevin Hegg in Ancestry\u2019s digitized set. The Social Security number field is covered.' },
        { t: 'doc', h: 'What the form says of him',
          before: 'He was born in Norfolk and was twenty-two years old. The form names his father and mother.',
          img: 'img/cases/mooring-1943-03-19-who.jpg', iw: 490, ih: 455,
          alt: 'Lines 4 to 16 of the certificate, filled in by hand. The transcription follows.',
          lines: [
            '4. Sex: M. 5. Color or race: C. 6. (a) Single, married, widowed, divorced: single.',
            '6. (b) Name of husband or wife: [left blank]',
            '7. Date of birth of deceased: May 8, 1920.',
            '8. Age: 22 years, 10 months.',
            '9. Birthplace: Norfolk, Virginia.',
            '10. Usual occupation: none.',
            '11. Industry or business: [left blank]',
            'Father. 12. Name: Bunch Mooring. 13. Birthplace: Norfolk, Va.',
            'Mother. 14. Maiden name: Roxana Battle [first name uncertain]. 15. Birthplace: N.C.',
            '16. (a) Informant\u2019s own signature: C. C. Peyton. (b) Address: 500 Spring St., Richmond, Va.' ],
          note: 'His mother\u2019s first name is hard to read, and Roxana is a best reading. The informant is the person who supplied these facts. The doctor who signed the certificate gives the same address, 500 Spring Street. The form gives the place of death as the Virginia State Penitentiary.',
          src: 'Virginia Department of Health, certificate of death for James Mooring Jr., state file no. 5434, 1943. Located by Kevin Hegg in Ancestry\u2019s digitized set.' },
        { t: 'doc', h: 'The cause of death',
          before: 'He died at 8:39 in the morning.',
          img: 'img/cases/mooring-1943-03-19-cause.jpg', iw: 585, ih: 222,
          alt: 'The medical certification on the certificate, lines 20 and 21, lettered by hand in capitals. The transcription follows.',
          lines: [
            { hd: 'Medical certification' },
            '20. Date of death: March 19, 1943, 8:39 A.M.',
            '21. I hereby certify that I attended the deceased from [left blank] to [left blank]; that I last saw him alive on Mar. 19, 1943; and that death occurred on the date and hour stated above.',
            'Immediate cause of death: Electrocution by order of Corp. Court Norfolk City, Va. Part II.' ],
          note: 'Lower down, the form asks whether a death from external causes was an accident, a suicide or a homicide. The answer lettered in is \u201c(See above).\u201d The doctor signs C. C. Chewning Jr., M.D., and dates it 3/19/43.',
          src: 'Virginia Department of Health, certificate of death for James Mooring Jr., state file no. 5434, 1943. Located by Kevin Hegg in Ancestry\u2019s digitized set.' },
        { t: 'doc', h: 'Where the undertaker signs',
          before: 'Lines 17 and 18 say what was done with the body.',
          img: 'img/cases/mooring-1943-03-19-lines.jpg', iw: 792, ih: 192,
          alt: 'Lines 17 and 18 of the certificate. The words State Anatomical Board are stamped twice. The transcription follows.',
          lines: [
            '17. (a) Burial, cremation, or removal? removal',
            '(b) Place: [left blank] Date: Mar 19 1943',
            '18. (a) Signature of funeral director: State Anatomical Board',
            '(b) Address: State Anatomical Board' ],
          note: 'The word \u201cremoval\u201d and the date are written by hand. \u201cState Anatomical Board\u201d is a rubber stamp, struck once on each line. No place is given. The body left the penitentiary the day he died.',
          src: 'Virginia Department of Health, certificate of death for James Mooring Jr., state file no. 5434, 1943. Located by Kevin Hegg in Ancestry\u2019s digitized set.' },
        { t: 'stats', h: 'Often enough to have a stamp made', from: 1940, to: 1948, white: true,
          before: 'A stamp is made for words that are written again and again. These are the site\u2019s counts for the years around his death.',
          after: 'Since 1908 the law had let a family claim its dead, if the family learned the date and paid to bring the body home. Nothing on the certificate says whether his was told.' },
        { t: 'doc', h: 'Seven months later, the same form',
          before: 'Harry Farris, a white man, was electrocuted on October 15, 1943. His certificate is the same printed form. On his, the same lines are filled in by hand.',
          img: 'img/cases/farris-1943-10-15-lines.jpg', iw: 900, ih: 223,
          alt: 'Lines 17 and 18 of the certificate of Harry Farris, filled in by hand. The transcription follows.',
          lines: [
            '17. (a) Burial, cremation, or removal? removal',
            '(b) Place: Forest Lawn [reading uncertain]. Date: Oct. 16, 1943',
            '18. (a) Signature of funeral director: Jos. W. Bliley Co.',
            '(b) Address: Richmond, Va.' ],
          note: 'An undertaker signed for him, and a place is written on the line that Mooring\u2019s certificate leaves blank. The place name is hard to read. Forest Lawn is one reading; Kevin Hegg\u2019s notes give Crest Lawn.',
          src: 'Virginia Department of Health, certificate of death for Harry Edward Farris, 1943. Located by Kevin Hegg in Ancestry\u2019s digitized set.' },
        { t: 'end', h: 'What is not known', eid: 'anat-19430319-51710-01',
          p: ['Which medical school received him. The certificate names only the Board.',
              'Whether his father or mother asked for his body, or was told where it had gone.',
              'What happened at his trial. The record used here gives the charge as murder and nothing more.',
              'Where his remains are.'],
          credit: 'This essay is built from the death certificates of James Mooring Jr. and Harry Farris, and from the site\u2019s data for 1940 to 1948.' }
      ]
    },
    {
      "id": "parker",
      "title": "Thornton Parker",
      "when": "1895",
      "eid": "anat-18950419-51069-01",
      "pages": [
        {
          "t": "cover",
          "eid": "anat-18950419-51069-01",
          "title": "Thornton Parker",
          "charge": "Attempted rape",
          "stamp": false,
          "lines": [
            "1895-04-19 · Frederick",
            "A reporter expected his body to go to Charlottesville."
          ],
          "fate": "A reporter expected his body to go to Charlottesville.",
          "lead": "The sheriff waited for Parker to drop a handkerchief."
        },
        {
          "t": "text",
          "h": "March 5 to April 19",
          "p": [
            "The accusation arose on March 5 near Middletown in Frederick County. Forty-five days later, Sheriff Gore hanged Thornton Parker in Winchester.",
            "The Shenandoah Herald called this the first trial under a Virginia law that made attempted rape punishable by death. The distinction between an attempt and a completed assault mattered to the people who challenged the law."
          ],
          "src": "Shenandoah Herald, April 26, 1895, p. 2",
          "art": "A0031"
        },
        {
          "t": "text",
          "h": "Three jails and a train",
          "p": [
            "The Rockingham Register traced Parker from Winchester to Berryville and on to Front Royal. Each move, the paper reported, came amid fears that a mob would lynch him.",
            "On Thursday, fifty-two men of the Harrisonburg Guards boarded the 4:25 train. They knew only that they were to meet Colonel Baker at Woodstock. The trial was set for Friday.",
            "The Register gave the minimum prison term as five years. The act approved January 15, 1894, gave jurors a choice between three to eighteen years in prison and death."
          ],
          "src": "The Rockingham Register, March 15, 1895, p. 3 · The Guards Called Out · Acts of Assembly, 1893–94, ch. 32, § 1, discussed in Hart v. Commonwealth, 131 Va. 726, 740–41",
          "url": "https://www.courtlistener.com/opinion/6919153/hart-v-commonwealth/"
        },
        {
          "t": "quote",
          "h": "The signal",
          "before": "The Herald reported that Parker acknowledged the act and asked forgiveness. Someone put a handkerchief in his hands. He was to let it fall when he was ready.",
          "q": [
            "O Lord search my heart"
          ],
          "after": "The reporter placed these words just before the handkerchief fell. The trap opened at 9:48. A physician pronounced Parker dead at 10:07.",
          "src": "Shenandoah Herald, April 26, 1895, p. 2",
          "art": "A0031"
        },
        {
          "t": "quote",
          "h": "An editorial in Richmond",
          "before": "Three weeks later the Richmond Planet asked what purpose the new law served. Its answer was blunt.",
          "q": [
            "Gentlemen it was a license to hang Negroes."
          ],
          "after": "The editor argued that the legislature had put racial violence into law. He predicted that a white man would one day face the same penalty.",
          "src": "Richmond Planet, May 11, 1895, p. 2",
          "art": "A0032"
        },
        {
          "t": "quote",
          "h": "Who took his body?",
          "before": "Several relatives had come to Winchester. The Herald described what might happen to Parker’s body.",
          "q": [
            "Several of his relatives were present, but his body not being claimed by them it is supposed it will be sent to the anatomical board at Charlottesville."
          ],
          "after": "The paper reported that relatives were present. It did not say that anyone saw the body leave Winchester.",
          "src": "Shenandoah Herald, April 26, 1895, p. 2",
          "art": "A0031"
        },
        {
          "t": "text",
          "h": "Two families",
          "p": [
            "On May 4 the Planet reported that a father had brought a wagon to take his son home. A representative of the Medical College demanded the body.",
            "That father had come for Morris Hopkins. The account cannot establish what Parker’s relatives asked the sheriff to do."
          ],
          "src": "Richmond Planet, May 4, 1895, p. 2",
          "art": "A0037"
        },
        {
          "t": "text",
          "h": "A mother in Richmond",
          "p": [
            "A week before its May 11 editorial, the Planet had interviewed Morris Hopkins’s mother. Her son wanted to lie beside his sister Julia. The family had made arrangements to take him home.",
            "For Hopkins, the account records the family’s arrangements for burial. For Parker, the Herald offers a prediction."
          ],
          "src": "Richmond Planet, May 4, 1895, p. 1",
          "art": "A0036"
        },
        {
          "t": "end",
          "eid": "anat-18950419-51069-01",
          "h": "What remains open",
          "p": [
            "Did anyone file a claim for Parker’s body? The sheriff’s correspondence or a burial account could show what followed the hanging.",
            "A dated Board entry or a University of Virginia receipt would establish another step. No such entry has been identified here."
          ]
        }
      ]
    },
    {
      "id": "bacon",
      "title": "Doc Bacon",
      "when": "1903",
      "eid": "anat-19031003-51117-01",
      "pages": [
        {
          "t": "cover",
          "eid": "anat-19031003-51117-01",
          "title": "Doc Bacon",
          "charge": "Attempted Rape",
          "stamp": false,
          "lines": [
            "1903-10-03 · Mecklenburg",
            "His body went to the University of Virginia for dissection."
          ],
          "fate": "His body went to the University of Virginia for dissection.",
          "lead": "The prosecutor who convicted him came to believe that he was innocent. Bacon was hanged a month later."
        },
        {
          "t": "text",
          "h": "Meal in her eyes",
          "p": [
            "On the night of Wednesday, July 22, 1903, Mrs. C. E. Geoghegan was sitting alone on her porch in Chase City. A man threw meal in her face and seized her by the throat. Her screams woke her children, and he ran.",
            "The meal had blinded her. The Times-Dispatch reported that she could not see the man. She remembered only what he said to her."
          ],
          "src": "Richmond Times-Dispatch, July 24, 1903, p. 1, and July 25, 1903, p. 1",
          "art": "A0946"
        },
        {
          "t": "text",
          "h": "The jail broken open",
          "p": [
            "A posse arrested four Black men the next morning. That night Anderson Finch, who was about eighteen, said that Bacon had attacked her while he kept watch. Bacon denied it.",
            "The guards said that 75 to 100 men broke open the jail and took both prisoners out. The crowd was talked into giving them back. By morning they were on the road to Boydton, guarded by twelve men with rifles."
          ],
          "src": "Richmond Times-Dispatch, July 25, 1903, p. 1, and July 30, 1903, p. 6",
          "art": "A0946"
        },
        {
          "t": "quote",
          "h": "One day in court",
          "before": "The trial opened on July 28, with 45 soldiers guarding the courthouse. The judge asked Bacon if he had a lawyer. He did not. William Powell, the prosecutor of another county, agreed after some urging to question the witnesses.",
          "q": [
            "The jury were out only about twenty minutes."
          ],
          "after": "Finch was tried next. The next morning the judge refused both men new trials and told them that they would hang on September 2.",
          "src": "Richmond Times-Dispatch, July 29, 1903, p. 5",
          "art": "A0948"
        },
        {
          "t": "quote",
          "h": "A rope around his neck",
          "before": "Finch was the main witness against Bacon. After the trial, a reporter spoke with him through the door of his cell in Petersburg.",
          "q": [
            "The reason I swore to a lie about Dock was because when they arrested me at Chase City they put a rope around my neck and threatened to hang me."
          ],
          "after": "Finch did not hold to one story. The night after the trial he told Bacon that he had lied. The next day, in court, he stood by his testimony. In Petersburg he said that he alone was guilty. Minutes before he was hanged on September 2, he said that he was innocent and had sworn to a lie. He also said that he did not know whether Bacon had done it.",
          "src": "The Norfolk Landmark, August 4, 1903, p. 10 · Richmond Times-Dispatch, September 3 and 4, 1903",
          "art": "H0103"
        },
        {
          "t": "text",
          "h": "The case against him",
          "p": [
            "Governor Andrew Jackson Montague gave his reasons for letting Bacon die. Meal had been found on Bacon’s clothes, on his knife and in his hair. Bacon said that a man named Dudley had thrown it on him in play. Dudley denied it.",
            "The governor also said that Bacon had contradicted himself and had failed to prove that he was somewhere else. Bacon’s supporters answered that three men would swear he had been unloading meal at the depot the evening before."
          ],
          "src": "Richmond Times-Dispatch, September 4, 1903, pp. 1 and 3 · The Norfolk Landmark, September 2, 1903, p. 6",
          "art": "A0950"
        },
        {
          "t": "quote",
          "h": "The prosecutor’s telegram",
          "before": "A first delay had moved Bacon’s hanging to Friday, September 4. That day the prosecutor, E. C. Goode, telegraphed the governor and asked for thirty days. The Times-Dispatch reported that",
          "q": [
            "he was clearly of opinion that the negro was innocent."
          ],
          "after": "The governor said that Goode had found “some additional facts.” No report says what they were. The delay reached Boydton as the last prayers were being said.",
          "src": "Richmond Times-Dispatch, September 5, 1903, p. 1",
          "art": "A0951"
        },
        {
          "t": "text",
          "h": "The crowd at Boydton",
          "p": [
            "Men from Chase City gathered at the jail to stop officers from taking Bacon away. The sheriff armed a posse. The judge spoke from the jail steps for fifteen or twenty minutes. He told the crowd that Bacon would hang.",
            "The next day about 200 people met at Chase City to condemn the governor for the delay."
          ],
          "src": "Richmond Times-Dispatch, September 5, 1903, p. 1 · The Morning Star, Wilmington, N.C., September 6, 1903, p. 4",
          "art": "A0935"
        },
        {
          "t": "text",
          "h": "Was the trial fair?",
          "p": [
            "A Petersburg reporter wrote that jurors had left the courtroom during the trial and that the crowd cheered when the prosecutor asked for death. T. H. Boyd of Boydton, who was there, denied it. He said that the jury had stayed together.",
            "Boyd did confirm that the judge had spoken of a family tie. The accuser’s husband was a cousin of the judge’s wife. Boyd also wrote that Goode’s “efforts in Bacon’s behalf are at an end.”"
          ],
          "src": "The Norfolk Landmark, October 3, 1903, p. 8",
          "art": "H0108"
        },
        {
          "t": "quote",
          "h": "October 3",
          "before": "The governor refused a third delay. He said that the judge and the prosecutor agreed with him that there was no new evidence. Bacon spoke to the crowd from the gallows.",
          "q": [
            "I am innocent. God is my judge, and I thank God He is just. I don’t know anything about the crime."
          ],
          "after": "The trap fell at 12:34 p.m.",
          "src": "The Norfolk Landmark, October 4, 1903, p. 1 · Richmond Planet, October 10, 1903, p. 1",
          "art": "H0107"
        },
        {
          "t": "quote",
          "h": "The express office",
          "before": "The Richmond Planet called the hanging a judicial murder. It reported that his body was sent to the University of Virginia for dissection.",
          "q": [
            "BACON is to get no rest even beyond the grave."
          ],
          "after": "The university had received Finch’s body a month earlier, the Times-Dispatch reported.",
          "src": "Richmond Planet, October 10, 1903, p. 4 · Richmond Times-Dispatch, September 3, 1903, p. 6",
          "art": "A0124"
        },
        {
          "t": "end",
          "eid": "anat-19031003-51117-01",
          "h": "What remains open",
          "p": [
            "What did Goode learn on September 4, and why did he stop helping Bacon a month later? His telegram and Finch’s sworn statement may survive in the state’s papers at the Library of Virginia.",
            "Who sat on the jury? The county’s order book for July 25 to 29, 1903 should name the jurors and record how Bacon got his lawyer."
          ]
        }
      ]
    },
    {
      "id": "green",
      "title": "Winston Green",
      "when": "1908",
      "eid": "anat-19081030-51041-01",
      "pages": [
        {
          "t": "cover",
          "eid": "anat-19081030-51041-01",
          "title": "Winston Green",
          "charge": "Attempted Rape",
          "stamp": false,
          "lines": [
            "1908-10-30 · Chesterfield",
            "The Richmond burial record says Charlottesville."
          ],
          "fate": "The Richmond burial record says Charlottesville.",
          "lead": "The report of his sentence ended with five words about the defense."
        },
        {
          "t": "text",
          "h": "A buggy near Midlothian",
          "p": [
            "A Chesterfield dispatch reported that Winston Green stopped a buggy carrying a girl and her friends and ordered her out. The writer said he fled and was later held in the Manchester jail.",
            "The newspaper described the girl as thirteen. The jury convicted Green of attempted criminal assault. The dispatch, dated September 26, said the court sentenced him that day to die on October 30."
          ],
          "src": "Richmond Times-Dispatch, September 27, 1908, p. 13",
          "art": "A0786"
        },
        {
          "t": "quote",
          "h": "The last sentence",
          "before": "The correspondent assured readers that the verdict pleased the community. The next sentence closed the report.",
          "q": [
            "The negro had no counsel."
          ],
          "after": "The newspaper left no account of how the court handled representation. The order book and any surviving fee vouchers could test its claim.",
          "src": "Richmond Times-Dispatch, September 27, 1908, p. 13",
          "art": "A0786"
        },
        {
          "t": "text",
          "h": "Two September dates",
          "p": [
            "After the execution, the Daily Press described an initial denial followed by what the paper called a confession. The clipping supplies no signed statement or account of the questioning.",
            "The Daily Press gave the sentencing date as September 20. The dispatch written at the courthouse on September 26 gives stronger evidence of the date."
          ],
          "src": "Daily Press, October 31, 1908, p. 8",
          "art": "A0785"
        },
        {
          "t": "text",
          "h": "What the advisers heard",
          "p": [
            "A Lynchburg dispatch said Green entered the chamber without speaking. It also claimed that he had confessed to his spiritual advisers before he died.",
            "The paper named no adviser and quoted no words from Green. We cannot tell whether the two newspapers were describing the same conversation."
          ],
          "src": "The News, Lynchburg, October 31, 1908, p. 7",
          "art": "A0795"
        },
        {
          "t": "text",
          "h": "How old was Green?",
          "p": [
            "The Richmond register lists Green as nineteen. Other accounts give his age as seventeen. No date of birth appears in the register.",
            "The physician recorded death at 7:35 in the morning. The city received the record the following day. Both lines for his parents’ names are blank."
          ],
          "src": "Richmond death register, no. 2126, October 30, 1908",
          "url": "img/certs/1908-10-30-green.jpg"
        },
        {
          "t": "quote",
          "h": "A word written twice",
          "before": "Someone wrote over an earlier entry and repeated the destination beneath it.",
          "q": [
            "Charlottesville"
          ],
          "after": "The burial or removal date is October 31. The overwritten words are hard to read. The city name alone cannot tell us whether a relative, a cemetery or a medical school received him.",
          "src": "Richmond death register, no. 2126, burial or removal field",
          "url": "img/certs/1908-10-30-green.jpg"
        },
        {
          "t": "text",
          "h": "Who met the coffin?",
          "p": [
            "In a later history of the penitentiary, Dale Brumfield describes a visit from Green’s family on the eve of his execution and says his father received his body for burial.",
            "The register names Charlottesville. It leaves open whether Green’s father took the coffin there. A receipt, removal permit or burial entry might identify who did."
          ],
          "src": "Dale M. Brumfield, Virginia State Penitentiary, excerpt in Style Weekly"
        },
        {
          "t": "end",
          "eid": "anat-19081030-51041-01",
          "h": "What remains open",
          "p": [
            "Did the family arrange the burial? The surviving clipping breaks off before the passage about the family’s plans. The undertaker’s register might settle the question.",
            "Who petitioned for clemency? The names on an original petition could help identify Green’s family and establish his age."
          ]
        }
      ]
    },
    {
      "id": "hart",
      "title": "Harry Hart",
      "when": "1922",
      "eid": "anat-19220123-51015-01",
      "pages": [
        {
          "t": "cover",
          "eid": "anat-19220123-51015-01",
          "title": "Harry Hart",
          "charge": "Attempted Rape",
          "stamp": false,
          "lines": [
            "1922-01-23 · Augusta",
            "Relatives in Staunton expected his body the next morning."
          ],
          "fate": "Relatives in Staunton expected his body the next morning.",
          "lead": "The first jury could not agree. Two days after the trial began, Harry Hart faced another jury."
        },
        {
          "t": "text",
          "h": "The road into Staunton",
          "p": [
            "On December 8, 1920, a seventeen-year-old was walking to work when she was attacked. Her sister heard her cries from the porch. The location of that porch mattered on appeal.",
            "Hart’s lawyers questioned whether the prosecution had proved that the attack took place in Augusta County. The court used the road, the house and the distance the cries carried to put the attack outside the Staunton city line."
          ],
          "src": "Hart v. Commonwealth, 131 Va. 726, November 17, 1921 · The Roanoke Times, December 9, 1920, p. 9",
          "url": "https://www.courtlistener.com/opinion/6919153/hart-v-commonwealth/"
        },
        {
          "t": "text",
          "h": "The skirt in the road",
          "p": [
            "The Roanoke Times reported that the young woman could not identify Hart when police first brought him before her. An officer took a black skirt found in the road to Hart’s home. His wife reportedly recognized the stains left by whitewashing the house.",
            "Officials told the paper that Hart admitted the facts. The appellate court later cited evidence that Hart had admitted intent at his first trial. The two accounts describe different occasions."
          ],
          "src": "The Roanoke Times, December 9, 1920, p. 9 · Hart v. Commonwealth, 131 Va. 726, 751",
          "art": "A0789"
        },
        {
          "t": "text",
          "h": "Ten for death, two for prison",
          "p": [
            "On December 10, Judge Henry Holt discharged the first jury. An account from the Staunton News-Leader reprinted in Charlottesville reported that ten jurors wanted death and two held out for eighteen years, the longest prison term the law allowed.",
            "The paper described the vote as what was understood at the time. It also reported that crowds had dispersed by two in the morning. National Guardsmen took up positions around the courthouse and jail."
          ],
          "src": "The Daily Progress, December 10, 1920, p. 1, including excerpts from the Staunton News-Leader",
          "art": "A0790"
        },
        {
          "t": "text",
          "h": "The second jury",
          "p": [
            "On Saturday, December 11, three days after the reported attack, the second jury took twenty minutes to convict Hart of attempted rape and choose death. The same court-appointed lawyers had defended him at both trials.",
            "The appeals court treated the first jury’s disagreement as evidence that the lawyers had defended Hart ably. It found no request for a continuance and no reason in the record to conclude that the defense lacked time."
          ],
          "src": "The Daily Progress, December 13, 1920, p. 1 · Hart v. Commonwealth, 131 Va. 726, November 17, 1921",
          "art": "A0791"
        },
        {
          "t": "text",
          "h": "The prospect of a lynching",
          "p": [
            "Hart challenged the severity of a death sentence for an attempt. In upholding the law, the court reasoned that the threat of lynching could be nearly as great after an attempted rape as after a completed one.",
            "That reasoning made the danger of mob violence part of the justification for the penalty. It does not establish who stood outside the courthouse during Hart’s trials."
          ],
          "src": "Hart v. Commonwealth, 131 Va. 726, November 17, 1921",
          "url": "https://www.courtlistener.com/opinion/6919153/hart-v-commonwealth/"
        },
        {
          "t": "quote",
          "h": "The next morning in Staunton",
          "before": "The News Leader reported that Hart’s spiritual advisers had been with him shortly before officials took him to the electric chair at 7:45 a.m. Describing his body, the report said it",
          "q": [
            "was expected to arrive here early this morning to be claimed by relatives."
          ],
          "after": "The report does not establish whether the family received Hart’s body.",
          "src": "The News Leader, Staunton, January 24, 1922, p. 1",
          "art": "A0524"
        },
        {
          "t": "quote",
          "h": "A place, no grave",
          "before": "The certificate names Harry Hart, a married laborer of twenty-three, born in Augusta County. The destination appears in handwriting.",
          "q": [
            "Stanton Va."
          ],
          "after": "The local newspaper supports reading the place as Staunton. Neither record names a cemetery.",
          "src": "Virginia death certificate 972, January 23, 1922",
          "url": "img/certs/1922-01-23-hart.jpg"
        },
        {
          "t": "text",
          "h": "A burial lead in Swoope",
          "p": [
            "A volunteer memorial for Harry A. Hart gives the date and city of the execution and places his grave at Mount Chapel Cemetery in Swoope, west of Staunton.",
            "The memorial is a lead. A train arriving in Staunton and a burial in Swoope could fit the same journey. A church register or a contemporary funeral notice could settle the question."
          ],
          "src": "Find a Grave memorial 291361455, Ancestry collection 60525, record 288771621"
        },
        {
          "t": "end",
          "eid": "anat-19220123-51015-01",
          "h": "What remains open",
          "p": [
            "What survives of the testimony in each trial? The court minutes and defense papers could help test the press account of the first jury’s division.",
            "Do the Mount Chapel records show a burial in late January 1922? Who paid the undertaker, and who met the train?"
          ]
        }
      ]
    },
    {
      "id": "pannell", "preferTitle": true,
      "title": "Samuel Pannell",
      "when": "1932",
      "eid": "anat-19320520-51083-01",
      "pages": [
        {
          "t": "cover",
          "eid": "anat-19320520-51083-01",
          "title": "Samuel Pannell",
          "charge": "Rape",
          "stamp": false,
          "lines": [
            "1932-05-20 · Halifax",
            "The death certificate names M.C.V. as undertaker."
          ],
          "fate": "The death certificate names M.C.V. as undertaker.",
          "lead": "Before a jury had heard his case, eighteen-year-old Sam Pannell asked a detective to see that his body came home."
        },
        {
          "t": "text",
          "h": "The name on the record",
          "p": [
            "The certificate calls him Sam Pannell and lists his work as farm labor. He was born in Pittsylvania County. The clerk knew his age but entered his birth date as unknown.",
            "The form gives 500 Spring Street as both the place of death and Pannell’s residence. In the space for length of stay, the clerk entered two months and twenty days."
          ],
          "src": "Virginia death certificate 10584, May 20, 1932",
          "url": "img/certs/1932-05-20-pannell.jpg"
        },
        {
          "t": "text",
          "h": "What the January item says",
          "p": [
            "A January dispatch from South Boston reported that officers had moved three men to Lynchburg for safekeeping because of public feeling in the area.",
            "Two men in the dispatch shared Pannell’s surname. The brief item supplies no evidence against Sam Pannell. Establishing a link between the arrests and his prosecution requires the local court file."
          ],
          "src": "The News Leader, Staunton, January 31, 1932, p. 1",
          "art": "A0784"
        },
        {
          "t": "text",
          "h": "Two witnesses in Halifax",
          "p": [
            "On February 6 Judge Needham Turnbull appointed H. W. Tucker and William Leigh to defend Pannell. He pleaded not guilty. Two people testified. The woman who described the attack said the man wore a mask. She could not identify him.",
            "Detective Edmund S. Glass described about three hours of questioning and read a confession. The defense argued that misleading statements had led Pannell to expect a benefit. Turnbull allowed the confession into evidence."
          ],
          "src": "The Danville Register, February 7, 1932, p. 1",
          "art": "A0792"
        },
        {
          "t": "text",
          "h": "Eight minutes",
          "p": [
            "Each side had twenty minutes to argue. The jury took eight minutes to convict Pannell of rape and choose death. Turnbull set the execution for March 18.",
            "The correspondent estimated that a thousand people had gathered in Halifax and described the crowd as orderly. Within five minutes of the verdict, Glass and two deputies had Pannell on the road to Richmond for safekeeping."
          ],
          "src": "The Danville Register, February 7, 1932, p. 1",
          "art": "A0792"
        },
        {
          "t": "quote",
          "h": "A request before trial",
          "before": "Near the end of the courthouse report the correspondent described a request Pannell had made of the detective who questioned him.",
          "q": [
            "He had before his trial requested Detective Glass to see that his body was sent from Richmond to his home for burial"
          ],
          "after": "The account gives us Pannell’s wishes. It leaves us to ask what Glass did with the request and whether word of it ever reached the penitentiary.",
          "src": "The Danville Register, February 7, 1932, p. 1, excerpt",
          "art": "A0792"
        },
        {
          "t": "text",
          "h": "The letter to Governor Pollard",
          "p": [
            "The Danville Bee reported that Pannell wrote Governor John Garland Pollard a few days before his scheduled execution. He asked for time to prove his innocence. The paper gave no account of the evidence he had in mind. His letter has yet to surface.",
            "Anonymous notes threatening to burn the Crews home also appeared. On March 24 Sheriff Tune told the paper he did not know who had written them."
          ],
          "src": "The Bee, March 24, 1932, p. 3",
          "art": "A0794"
        },
        {
          "t": "text",
          "h": "The judge and the prosecutor",
          "p": [
            "The Richmond News Leader reported that the trial judge and the commonwealth’s attorney both recommended a stay. Too little time remained to finish an investigation.",
            "The paper placed the conviction in Halifax Circuit Court and gave May 20 as the new execution date. It did not say what the officials were investigating."
          ],
          "src": "The Richmond News Leader, March 23, 1932, p. 16",
          "art": "A0793"
        },
        {
          "t": "quote",
          "h": "Two clocks on May 20",
          "before": "The Richmond newspaper placed the attack in Halifax County. It said officials electrocuted Pannell at 7:45 that morning.",
          "q": [
            "He was pronounced dead five minutes later, Major Rice M. Youell, superintendent, said."
          ],
          "after": "The death certificate gives 7:40 a.m. It names the Circuit Court of Pittsylvania County. The courtroom dispatch and the report of the stay both place the proceedings in Halifax.",
          "src": "The Richmond News Leader, May 20, 1932, p. 9",
          "art": "A0787"
        },
        {
          "t": "quote",
          "h": "The disposition",
          "before": "In the space for burial, cremation or removal someone wrote one word.",
          "q": [
            "Anatomical"
          ],
          "after": "The date beside it appears to be May 21, the day after the execution. The undertaker line reads “M.C.V.” These entries connect the handling of his remains to the Medical College of Virginia.",
          "src": "Virginia death certificate 10584, May 20, 1932",
          "url": "img/certs/1932-05-20-pannell.jpg"
        },
        {
          "t": "quote",
          "h": "A separate question",
          "before": "The form also asked whether anyone performed an autopsy. The answer was typed.",
          "q": [
            "No"
          ],
          "after": "A medical examination, an autopsy and a later anatomical dissection are distinct events. This certificate answers the autopsy question. It supplies no account of a dissection.",
          "src": "Virginia death certificate 10584, May 20, 1932",
          "url": "img/certs/1932-05-20-pannell.jpg"
        },
        {
          "t": "text",
          "h": "Where might the letter be?",
          "p": [
            "The governor’s staff kept a folder for electrocutions from 1930 through 1932. Two more hold penitentiary correspondence for January through March and April through December 1932. The finding aid describes the folders. It does not name Pannell.",
            "The prison kept postponement orders in its execution files. An order might preserve the governor’s reply."
          ],
          "src": "Pollard papers, 23344a, I, box 118, folder 2 and box 117, folders 5–6",
          "url": "https://arvasarchive.org/catalog/vi_vi04700_c01_c983"
        },
        {
          "t": "text",
          "h": "The prison filed him under Sam",
          "p": [
            "File 150 bears his name and the date May 20, 1932. The warrant could settle which court sentenced him. A receipt could tell us who took custody of his remains.",
            "The archive lists correspondence, orders, respites and telegrams for this series. Only the folder itself can tell us which of those papers survive for Sam Pannell."
          ],
          "src": "Virginia Penitentiary, 41558, II.E, box 375, folder 30",
          "url": "https://arvasarchive.org/catalog/vi_vi00990_c02_c05_c150"
        },
        {
          "t": "end",
          "eid": "anat-19320520-51083-01",
          "h": "What remains open",
          "p": [
            "What did Pannell hope to prove? The Bee paraphrased his request. The original letter and the evidence he had in mind remain missing.",
            "Who took custody after the execution? An entry in the college register or a receipt from the Board could tell us how far the body traveled."
          ],
          "src": "Library of Virginia, Pollard papers, 23344a, series III, box 162",
          "url": "https://arvasarchive.org/catalog/vi_vi04700_c03_c06"
        }
      ]
    },
    {
      "id": "jackson",
      "title": "Albert Jackson Jr.",
      "when": "1952",
      "eid": "anat-19520825-51540-01",
      "pages": [
        {
          "t": "cover",
          "eid": "anat-19520825-51540-01",
          "title": "Albert Jackson Jr.",
          "charge": "Rape",
          "stamp": false,
          "lines": [
            "1952-08-25 · Charlottesville City",
            "Buried August 26 at Oakwood Cemetery in Charlottesville."
          ],
          "fate": "Buried August 26 at Oakwood Cemetery in Charlottesville.",
          "lead": "Virginia set at least three dates for Albert Jackson’s execution before it carried out the sentence."
        },
        {
          "t": "text",
          "h": "Charlottesville, May 5, 1951",
          "p": [
            "A woman leaving work at a restaurant testified that Jackson attacked and raped her near Main and Second streets. A police officer interrupted the assault. Jackson testified that he had been drinking and remembered little of the night.",
            "On July 5, 1951, a jury of nine white men, two white women and one Black man chose death. The following day the judge set September 14 as the execution date. An appeal delayed it."
          ],
          "src": "Jackson v. Commonwealth, 193 Va. 664, April 21, 1952 · Jury and sentence dates from The Daily Progress, August 25, 1952, p. 1",
          "url": "https://www.courtlistener.com/opinion/1319182/jackson-v-commonwealth/"
        },
        {
          "t": "text",
          "h": "What the jury learned about 1948",
          "p": [
            "On February 17, 1948, a court sentenced Jackson to ten years for a felony. Dr. Brick, the prison psychiatrist, examined him on April 3. The examination tells us little about what treatment, if any, followed.",
            "The parole board released him on August 28, 1950, just over two and a half years after sentencing. In the later capital trial, the defense put the earlier examination and the parole decision before jurors as reasons to spare his life."
          ],
          "src": "Jackson v. Commonwealth, 193 Va. 664, April 21, 1952",
          "url": "https://www.courtlistener.com/opinion/1319182/jackson-v-commonwealth/"
        },
        {
          "t": "text",
          "h": "The appeal",
          "p": [
            "Jackson challenged the sufficiency of the evidence, the admission of a written confession and the prosecutor’s closing argument. The prosecutor had asked jurors to consider dangerous animals in cages.",
            "The judges treated the analogy as an argument about punishment and rejected the defense’s reading of it as a comparison of Jackson to a caged animal. They upheld the conviction on April 21, 1952."
          ],
          "src": "Jackson v. Commonwealth, 193 Va. 664, April 21, 1952",
          "url": "https://www.courtlistener.com/opinion/1319182/jackson-v-commonwealth/"
        },
        {
          "t": "text",
          "h": "Lightning and a second stay",
          "p": [
            "Lightning interrupted the current to the electric chair on June 28, two days before Jackson was scheduled to die. Officials set another date, July 28.",
            "On July 26, Judge R. Watson Sadler granted a stay so that the defense could seek clemency from Governor John Battle. July 28 passed without an execution."
          ],
          "src": "The Daily Progress, August 25, 1952, p. 1",
          "art": "A0783"
        },
        {
          "t": "text",
          "h": "The last weekend",
          "p": [
            "Lawyers Spottswood Robinson III and S. W. Tucker sought a federal order to halt the execution. Howard Carwile, retained by a committee organized to save Jackson, pursued habeas relief and sent the governor three telegrams.",
            "On Monday, August 25, 1952, prison superintendent W. Frank Smyth Jr. reported that Jackson had been pronounced dead at 7:39 a.m. He was twenty-four."
          ],
          "src": "The Daily Progress, August 25, 1952, p. 1",
          "art": "A0783"
        },
        {
          "t": "quote",
          "h": "The cemetery line",
          "before": "The clerk marked the first box in the disposition section with an X. In the space for the cemetery, a hand supplied a name.",
          "q": [
            "Oakwood Cemetery"
          ],
          "after": "The adjoining field reads “Charlottesville, Va”. The certificate dates disposition to August 25, the day of execution.",
          "src": "Virginia death certificate 18771, August 25, 1952",
          "url": "img/certs/1952-08-25-jackson.jpg"
        },
        {
          "t": "quote",
          "h": "The next day at Oakwood",
          "before": "The Charlottesville cemetery register gives the name as JACKSON, ALBERT. The heading over its last column reads “Date Buried.”",
          "q": [
            "1952-08-26"
          ],
          "after": "Oakwood, division E, block 013, row A, grave 12. The certificate gives August 25. The city records burial on August 26, the next day. The name, date and cemetery together make a strong identification.",
          "src": "City of Charlottesville, cemetery register, plot 45822",
          "url": "https://apps.charlottesville.gov/cemeterysearch/Map/?PlotID=45822"
        },
        {
          "t": "end",
          "eid": "anat-19520825-51540-01",
          "h": "What remains open",
          "p": [
            "Who arranged the burial? The city gives a grave location. A funeral account or the cemetery’s original order might identify the person who made the arrangements.",
            "The earlier case deserves its own record. Compare the 1948 judgment and parole file with the account of the earlier prosecution presented to the 1951 jury."
          ]
        }
      ]
    }
  ];
  window.GTD_ESSAYS = FILES;
  if (!document.getElementById('track')) return;
  // Old story bookmarks enter the same case file at the requested page.
  const people = FILES.filter(f=>f.eid);
  function oldLink() {
    const match = /^#([a-z0-9-]+)(?:\/(\d+))?$/.exec(location.hash);
    const story = match && people.find(f=>f.id===match[1]);
    if (!story) return false;
    const n=Math.max(1, Math.min(story.pages.length, Number(match[2]) || 1));
    location.replace('index.html#r-'+story.eid+'/page/'+n);
    return true;
  }
  if (oldLink()) return;
  FILES = FILES.filter(f=>!f.eid);
  var PLANNED = [];

  /* ---------- small helpers ---------- */
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function fmtDate(iso) {
    var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(iso || '');
    if (!m) { return iso || ''; }
    return MONTHS[+m[2] - 1] + (+m[3] ? ' ' + (+m[3]) + ',' : '') + ' ' + m[1];
  }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    for (k in attrs || {}) {
      if (attrs[k] == null) { continue; }
      if (k === 'text') { n.textContent = attrs[k]; } else { n.setAttribute(k, attrs[k]); }
    }
    (kids || []).forEach(function (c) { if (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); } });
    return n;
  }
  function paras(list, cls) {
    return (list || []).map(function (s) {
      if (typeof s === 'string') { return el('p', { class: cls || null, text: s }); }
      return s.hd ? el('p', { class: 'hd', text: s.hd }) : el('p', { class: 'sig', text: s.sig });
    });
  }
  function srcLine(text, art, url) {
    const p = el('p', {class:'src'}, [text || '']);
    const a=artById[art];
    if (a && (a.clip || a.text || a.notes)) {
      p.append(' ',el('button',{class:'source-button',type:'button','data-newspaper':art,
        text:a.clip?'View clipping':a.text?'Read text':'View source note'}));
    } else if (url && /^(?:img\/certs\/|https:\/\/(?:www\.courtlistener\.com|arvasarchive\.org|apps\.charlottesville\.gov)\/)/.test(url)) {
      p.append(' ',el('a',{href:url,target:'_blank',rel:'noopener',text:url.startsWith('img/')?'View the death record ↗':'Consult source ↗'}));
    }
    return p;
  }
  function picture(pg) {
    return el('figure', null, [
      el('img', { src: pg.img, width: pg.iw || null, height: pg.ih || null, alt: pg.alt || '', loading: 'lazy', decoding: 'async' }),
      pg.cap ? el('figcaption', { text: pg.cap }) : null
    ]);
  }

  /* ---------- one sheet for each kind of page ---------- */
  var KIND = {
    cover: function (pg, file, fi) {
      var e = pg.eid && exById[pg.eid], kids = [el('p', { class: 'kicker', text: file.eid ? 'Illustrated story' : (pg.kicker || 'Background essay') })];
      kids.push(el('h1', { text: e ? (file.preferTitle ? file.title : e.name) : pg.title }));
      if (e) {
        kids.push(el('p', { class: 'meta', text: 'Executed ' + fmtDate(e.date) + ' \u00b7 ' + e.method }));
        kids.push(el('p', { class: 'meta', text: [[e.race, (e.sex || '').toLowerCase()].join(' ').trim(), e.county, (pg.charge ? 'Conviction · ' + pg.charge : 'Recorded offense · ' + (e.crime || '').toLowerCase())].filter(Boolean).join(' \u00b7 ') }));
        if (pg.stamp !== false && e.status === 'Yes') { kids.push(el('span', { class: 'stamp', text: 'State Anatomical Board' })); }
        if (e.status === 'Yes' || pg.fate) {
          kids.push(el('p', { class: 'fate', style: pg.stamp !== false && e.status === 'Yes' ? null : 'margin-top:1rem', text: pg.fate || 'The body was sent to ' + (/^University|^Medical/.test(e.school) ? 'the ' : '') + e.school + '.' }));
        }
      } else { (pg.lines || []).forEach(function (l) { kids.push(el('p', { class: 'meta', text: l })); }); }
      if (pg.lead) { kids.push(el('p', { class: 'lead', style: 'margin-top:1rem', text: pg.lead })); }
      kids.push(el('p', { class: 'hint', text: file.pages.length + ' pages \u00b7 swipe, or use the arrows' }));
      return { cls: 'cover', kids: kids };
    },
    text: function (pg) {
      return { cls: 'text', kids: [el('h2', { text: pg.h })].concat(paras(pg.p), pg.src ? [srcLine(pg.src, pg.art, pg.url)] : []) };
    },
    quote: function (pg) {
      return { cls: 'quote', kids: [
        pg.h ? el('h2', { text: pg.h }) : null,
        pg.before ? el('p', { text: pg.before }) : null,
        el('blockquote', null, paras(pg.q)),
        srcLine(pg.src, pg.art, pg.url),
        pg.after ? el('p', { style: 'margin-top:1rem', text: pg.after }) : null
      ] };
    },
    pic: function (pg) {
      return { cls: 'pic', kids: [picture(pg), pg.src ? srcLine(pg.src, pg.art, pg.url) : null] };
    },
    doc: function (pg) {
      const scan=picture(pg);
      const text=el('div',{class:'read'},paras(pg.lines));
      const newspaper=!pg.img.startsWith('img/certs/');
      return { cls: 'doc', kids: [
        el('h2', { text: pg.h }),
        pg.before ? el('p', { text: pg.before }) : null,
        newspaper ? GTDPress.passage(scan,text,pg.h) : scan,
        newspaper ? null : text,
        pg.note ? el('p', { class: 'note', text: pg.note }) : null,
        srcLine(pg.src, pg.art, pg.url)
      ] };
    },
    clip: function (pg) {
      var a = artById[pg.art] || {}, kids = [el('h2', { text: pg.h }), pg.before ? el('p', { text: pg.before }) : null];
      if (pg.q) { kids.push(el('blockquote', null, [el('p', { text: pg.q })])); }
      if (a.clip || a.text) kids.push(GTDPress.articleCard(a));
      if (pg.note) { kids.push(el('p', { class: 'note', text: pg.note })); }
      return { cls: 'doc', kids: kids };
    },
    stats: function (pg) {
      var from = pg.from || 1880, to = pg.to || CUTOFF;
      var V = D.executions.filter(function (e) { return e.year >= from && e.year <= to; });
      var sent = V.filter(function (e) { return e.status === 'Yes'; });
      var black = sent.filter(function (e) { return e.race === 'Black'; });
      var white = V.filter(function (e) { return e.race === 'White'; });
      var whiteSent = white.filter(function (e) { return e.status === 'Yes'; });
      return { cls: 'stats', kids: [
        el('h2', { text: pg.h }),
        pg.before ? el('p', { text: pg.before }) : null,
        el('dl', null, [
          el('div', null, [el('dt', { text: String(V.length) }), el('dd', { text: 'people executed in Virginia, ' + from + ' to ' + to })]),
          el('div', null, [el('dt', { text: String(sent.length) }), el('dd', { text: 'records linking a body to the Board or a medical school' })]),
          el('div', null, [el('dt', { text: String(black.length) }), el('dd', { text: 'of those ' + sent.length + ' were Black' })]),
          pg.white ? el('div', null, [el('dt', { text: String(whiteSent.length) }), el('dd', { text: 'of the ' + white.length + ' white people executed in those years were sent' })]) : null
        ]),
        pg.after ? el('p', { text: pg.after }) : null
      ] };
    },
    end: function (pg, file, fi) {
      var leads = pg.eid ? D.articles.filter(function (a) { return a.eid === pg.eid && a.chk && a.chk !== 'excerpt' && a.chk !== 'index'; }).length : 0;
      var kids = [el('h2', { text: pg.h })].concat(paras(pg.p));
      if (leads) { kids.push(el('p', { text: leads + (leads === 1 ? ' more report is' : ' more reports are') + ' listed for this case and not yet read.' })); }
      var links = el('div', { class: 'links' });
      if (pg.eid) { links.appendChild(el('a', { href: 'index.html#r-' + pg.eid }, [el('span', { class: 'arrow', text: '\u2192 ' }), 'Open the complete record'])); }
      if (FILES[fi + 1]) { links.appendChild(jump(FILES[fi + 1].id, (FILES[fi + 1].eid ? 'Next story · ' : 'Next essay · ') + FILES[fi + 1].title)); }
      links.appendChild(jump('contents', 'All background essays'));
      kids.push(links);
      if (pg.credit) { kids.push(el('p', { class: 'src', style: 'margin-top:1rem', text: pg.credit })); }
      return { cls: 'end', kids: kids };
    }
  };
  function jump(id, label) {
    var b = el('button', { type: 'button' }, [el('span', { class: 'arrow', text: '\u2192 ' }), label]);
    b.addEventListener('click', function () { go(first[id] || 0); });
    return b;
  }

  /* ---------- build the track ---------- */
  var track = document.getElementById('track');
  var pages = [];        /* { file, n, of, label } for every screen */
  var first = { contents: 0 };

  (function contents() {
    var list = el('ol');
    FILES.forEach(function (f, i) {
      var b = el('button', { type: 'button' }, [
        el('span', { class: 'n', text: String(i + 1) }),
        el('span', { class: 't', text: f.title + (f.eid ? ', ' + f.when : '') }),
        el('span', { class: 'd', text: (f.eid ? '' : f.when + ' \u00b7 ') + f.pages.length + ' pages' })
      ]);
      b.addEventListener('click', function () { go(first[f.id]); });
      list.appendChild(el('li', null, [b]));
    });
    var sheet = el('div', { class: 'sheet toc' }, [
      el('span', { class: 'tab', text: 'Background essays' }),
      el('p', { class: 'kicker', text: 'From the Gallows to the Dissection Table' }),
      el('h1', { text: 'Background essays' }),
      el('p', { class: 'lead', style: 'margin-top:.7rem', text: 'These essays examine the law and the limits of the execution register.' }),
      list,
      el('div',{class:'links'},[el('a',{href:'index.html#files',text:'Nine People · Illustrated case files →'}),el('a',{href:'index.html#records',text:'Search all case files →'})]),
      PLANNED.length ? el('p', { class: 'soon', text: 'In preparation: ' + PLANNED.join('; ') + '.' }) : null,
      el('p', { class: 'src', text: 'Research by Kevin Hegg.' })
    ]);
    track.appendChild(el('section', { class: 'pg', id: 'contents', 'aria-label': 'Contents' }, [sheet]));
    pages.push({ file: null, label: 'Background essays' });
  }());

  FILES.forEach(function (f, fi) {
    first[f.id] = pages.length;
    f.pages.forEach(function (pg, i) {
      var made = KIND[pg.t](pg, f, fi);
      var sheet = el('div', { class: 'sheet ' + made.cls }, [
        el('span', { class: 'tab', text: (f.eid ? 'Story ' : 'Essay ') + (fi + 1) + ' \u00b7 ' + f.title }),
        el('span', { class: 'folio', text: (i + 1) + ' / ' + f.pages.length })
      ].concat(made.kids));
      var edge = i === 0 && fi > 0 ? ' starts-file' : '';
      if (i + 1 === f.pages.length && fi + 1 < FILES.length) edge += ' ends-file';
      track.appendChild(el('section', { class: 'pg' + edge, 'aria-label': f.title + ', page ' + (i + 1) + ' of ' + f.pages.length }, [sheet]));
      pages.push({ file: f, n: i + 1, of: f.pages.length, label: f.title });
    });
  });

  /* ---------- turning pages ---------- */
  var cur = 0;
  var title = document.getElementById('bar-title'), count = document.getElementById('bar-count');
  var prev = document.getElementById('prev'), next = document.getElementById('next'), fill = document.getElementById('line-fill');
  var more = document.getElementById('more'), sections = track.querySelectorAll('.pg');
  /* a long sheet scrolls inside its own screen: say so until the reader reaches its foot */
  function cue() { var s = sections[cur]; more.hidden = !(s && s.scrollHeight - s.clientHeight - s.scrollTop > 24); }
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(i) {
    const caseLink=document.getElementById('canonical-case'), person=pages[i]?.file?.eid;
    caseLink.hidden=!person;
    if(person)caseLink.href='index.html#r-'+person;
    else caseLink.removeAttribute('href');
    cur = i;
    var p = pages[i];
    title.textContent = p.label;
    count.textContent = p.file ? p.n + ' / ' + p.of : '';
    prev.disabled = i === 0; next.disabled = i === pages.length - 1;
    fill.style.width = (p.file ? p.n / p.of * 100 : 0) + '%';
    for (const [button, step, label] of [[prev, -1, 'Previous'], [next, 1, 'Next']]) {
      const neighbor = pages[i + step];
      const target = neighbor && neighbor.file !== p.file ? neighbor.label : 'page';
      button.setAttribute('aria-label', label + ' ' + target);
      button.title = label + ' ' + target;
    }
    var hash = p.file ? '#' + p.file.id + (p.n > 1 ? '/' + p.n : '') : '';
    try { history.replaceState(null, '', hash || location.pathname + location.search); } catch (err) { /* sandboxed frames may refuse */ }
    document.title = (p.file ? p.label + ' \u00b7 ' : '') + 'Background essays';
    cue();
  }
  function go(i, instant) {
    i = Math.max(0, Math.min(pages.length - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: instant || calm ? 'auto' : 'smooth' });
    if (instant || calm) { show(i); }
  }
  var tick = false;
  track.addEventListener('scroll', function () {
    if (tick) { return; }
    tick = true;
    requestAnimationFrame(function () {
      tick = false;
      var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      if (i !== cur && pages[i]) { show(i); }
    });
  }, { passive: true });
  prev.addEventListener('click', function () { go(cur - 1); });
  next.addEventListener('click', function () { go(cur + 1); });
  document.getElementById('to-contents').addEventListener('click', function () { go(0); });
  document.addEventListener('keydown', function (ev) {
    if (ev.defaultPrevented || document.querySelector('.press-reader[open]') || ev.altKey || ev.ctrlKey || ev.metaKey) { return; }
    if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { go(cur + 1); ev.preventDefault(); }
    else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { go(cur - 1); ev.preventDefault(); }
    else if (ev.key === 'Home') { go(0); ev.preventDefault(); }
  });
  window.addEventListener('resize', function () { go(cur, true); cue(); });
  Array.prototype.forEach.call(sections, function (s) { s.addEventListener('scroll', cue, { passive: true }); });
  track.addEventListener('load', cue, true);   /* pictures change a sheet's height when they arrive */

  function fromHash() {
    var m = /^#([a-z0-9-]+)(?:\/(\d+))?$/.exec(location.hash || '');
    if (!m || first[m[1]] == null) { return 0; }
    var f = FILES.filter(function (x) { return x.id === m[1]; })[0];
    return first[m[1]] + (f && m[2] ? Math.max(1, Math.min(f.pages.length, +m[2])) - 1 : 0);
  }
  window.addEventListener('hashchange', function () { if(oldLink())return; var i = fromHash(); if (i !== cur) { go(i, true); } });
  var start = fromHash();
  show(start);
  if (start) { requestAnimationFrame(function () { go(start, true); }); }
}());
