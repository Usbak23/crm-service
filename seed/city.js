const cities = [
  {
    _id: "5ebe59c7331c83a34baf723e",
    name: "Kota Langsa",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c78924a6c7b8e98607",
    name: "Kota Lhokseumawe",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c7e4b088490ece7b67",
    name: "Kota Sabang",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c7d0b217dea9c95606",
    name: "Kota Banda Aceh",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c75425aff56f34dbbf",
    name: "Kab. Bener Meriah",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c7d03c2d4ac7522310",
    name: "Kab. Aceh Tamiang",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c706be2c89cab8a41e",
    name: "Kab. Nagan Jaya",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c7225264830ae88098",
    name: "Kab. Aceh Jaya",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c7fdd60999409bd8c8",
    name: "Kab. Gayo Lues",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c7ee2c02edcdb51c21",
    name: "Kab. Aceh Barat Daya",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c7fc31de6085653e56",
    name: "Kab. Bireun",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c7756542accc590fc2",
    name: "Kab. Aceh Singkil",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c74653e4cc0f51cb40",
    name: "Kab. Simeulue",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c7f5343c28f78c48d6",
    name: "Kab. Aceh Utara",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c73cf3c5572ff4f70b",
    name: "Kab. Pidie",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c7550c61fed5854750",
    name: "Kab. Aceh Besar",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c75f85322139dd7ff5",
    name: "Kab. Aceh Barat",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c781dd1daa9a1dd002",
    name: "Kab. Tengah",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c70e8efef1a3dad172",
    name: "Kab. Aceh Timur",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c77ad4aac8613cfc0e",
    name: "Kab. Aceh Tenggara",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c7c0f0ed56e96eba71",
    name: "Kab. Aceh Selatan",
    province: "5ebe59c749aff052bdd6be24",
  },
  {
    _id: "5ebe59c701084bec7f76d005",
    name: "Kota Padang Sidempuan",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c7f9acc3b20ed4343b",
    name: "Kota Tebing Tinggi",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c7085b8c49e454be6c",
    name: "Kota Binjai",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c76f0d37c6143124c3",
    name: "Kota Tanjung Balai",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c7e3f1209f30f17549",
    name: "Kota Sibolga",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c73de00ed039973351",
    name: "Kota Pematang Siantar",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c7556262e708c84fee",
    name: "Kota Medan",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c74e9fa836454fe832",
    name: "Kab. Serdang Bedagai ",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c7174c911cd6dc591d",
    name: "Kab. Samosir ",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c74d03164b491fae60",
    name: "Kab. Humbang Hasundutan",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c7244cf62511571878",
    name: "Kab. Pakpak Barat",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c7b0d2d6eb6d81303f",
    name: "Kab. Nias Selatan",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c719c10292d1ef77ac",
    name: "Kab. Mandailing Natal",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c7a70d22849edc77c5",
    name: "Kab. Toba Samosir",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c79c13f93978cfb6b0",
    name: "Kab. Dairi",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c7dcaea3c2e706ee2d",
    name: "Kab. Labuhan Batu",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c77b624c8948946739",
    name: "Kab. Asahan",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c7cb1f5bc3b684c1b6",
    name: "Kab. Simalungun",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c783165b1fa1c91a65",
    name: "Kab. Deli Serdang",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c7b9b9a1287b027234",
    name: "Kab. Karo",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c7912f164569c98416",
    name: "Kab. Langkat",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c743988d18346005ef",
    name: "Kab. Nias",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c70b8a14a052f9e90a",
    name: "Kab. Tapanuli Selatan",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c73f6d374d5b02a297",
    name: "Kab. Tapanuli Utara",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c796ea87450d4a2e7e",
    name: "Kab. Tapanuli Tengah",
    province: "5ebe59c7f56c9fdb8b23ce4e",
  },
  {
    _id: "5ebe59c729528ebfd1645741",
    name: "Kota Pariaman",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c7138e9de586f5a323",
    name: "Kota Payakumbuh",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c70d90a4fbb116083a",
    name: "Kota Bukittinggi",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c7f32ab92b326dcb68",
    name: "Kota Padang Panjang",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c7d688c198cd63f000",
    name: "Kota Sawhlunto",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c7201c4408c3f5eca5",
    name: "Kota Solok",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c7efd16831cbc02516",
    name: "Kota Padang",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c7f7fdd582e553be59",
    name: "Kab. Pasaman Barat ",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c7cba5b0386d88c74f",
    name: "Kab. Solok Selatan ",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c753c1f4c7946ebfb9",
    name: "Kab. Dharmasraya",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c74881f6a86e65b1e2",
    name: "Kab. Kepulauan Mentawai",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c73348ca458bc9c80b",
    name: "Kab. Pasaman ",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c7590ed07ea49f9892",
    name: "Kab. Lima Puluh Kota",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c7f6f607640b4deeee",
    name: "Kab. Agam",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c768119815cff87c55",
    name: "Kab. Padang Pariaman",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c7887e9aa67d029b54",
    name: "Kab. Tanah Datar",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c7fd82802e853f2318",
    name: "Kab. Sw.lunto",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c7b07bd4384a39c1ad",
    name: "Kab. Solok",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c7a6157a6f8c5aad1e",
    name: "Kab. Pesisir Selatan",
    province: "5ebe59c7688656db16e42f85",
  },
  {
    _id: "5ebe59c7dd6f0f0f5c9cc662",
    name: "Kota Dumai",
    province: "5ebe59c705c5b0e073a2781b",
  },
  {
    _id: "5ebe59c7cdd52e5c2a6236b4",
    name: "Kota Pekan Baru",
    province: "5ebe59c705c5b0e073a2781b",
  },
  {
    _id: "5ebe59c7a2a941292bc74c27",
    name: "Kab. Kuantan Singingi",
    province: "5ebe59c705c5b0e073a2781b",
  },
  {
    _id: "5ebe59c77fc4887e8daef64e",
    name: "Kab. Siak",
    province: "5ebe59c705c5b0e073a2781b",
  },
  {
    _id: "5ebe59c711db6af10bc527c7",
    name: "Kab. Rokan Hilir",
    province: "5ebe59c705c5b0e073a2781b",
  },
  {
    _id: "5ebe59c7ceecb781bd21d94e",
    name: "Kab. Rokan Hulu",
    province: "5ebe59c705c5b0e073a2781b",
  },
  {
    _id: "5ebe59c7d19a1ed64c614050",
    name: "Kab. Pelalawan",
    province: "5ebe59c705c5b0e073a2781b",
  },
  {
    _id: "5ebe59c793207094d97944e8",
    name: "Kab. Indragiri Hilir",
    province: "5ebe59c705c5b0e073a2781b",
  },
  {
    _id: "5ebe59c7919eca7e7de9062e",
    name: "Kab. Bengkalis",
    province: "5ebe59c705c5b0e073a2781b",
  },
  {
    _id: "5ebe59c740ec66650705c7d1",
    name: "Kab. Indragiri Hulu",
    province: "5ebe59c705c5b0e073a2781b",
  },
  {
    _id: "5ebe59c7edc53ef62e073cfa",
    name: "Kab. Kampar",
    province: "5ebe59c705c5b0e073a2781b",
  },
  {
    _id: "5ebe59c775d79e02a2a50997",
    name: "Kab. Kerinci",
    province: "5ebe59c7931c1548419b6b1a",
  },
  {
    _id: "5ebe59c705cfdabbe8911b8e",
    name: "Kab. Tebo",
    province: "5ebe59c7931c1548419b6b1a",
  },
  {
    _id: "5ebe59c70a48061a3267ad8e",
    name: "Kab. Bungo",
    province: "5ebe59c7931c1548419b6b1a",
  },
  {
    _id: "5ebe59c783b4283b2e5156b5",
    name: "Kab. Tanjung Jabung Timur",
    province: "5ebe59c7931c1548419b6b1a",
  },
  {
    _id: "5ebe59c7282ac348363aa177",
    name: "Kab. Tanjung Jabung Barat",
    province: "5ebe59c7931c1548419b6b1a",
  },
  {
    _id: "5ebe59c72780b914bcdbe6b5",
    name: "Kab. Muaro Jambi",
    province: "5ebe59c7931c1548419b6b1a",
  },
  {
    _id: "5ebe59c7e0b094960c7caa3d",
    name: "Kab. Batanghari",
    province: "5ebe59c7931c1548419b6b1a",
  },
  {
    _id: "5ebe59c700b111928c706e04",
    name: "Kab. Sarolangun",
    province: "5ebe59c7931c1548419b6b1a",
  },
  {
    _id: "5ebe59c7c97b5107f2308855",
    name: "Kab. Merangin",
    province: "5ebe59c7931c1548419b6b1a",
  },
  {
    _id: "5ebe59c7d9113ef7ae78834b",
    name: "Kota Jambi",
    province: "5ebe59c7931c1548419b6b1a",
  },
  {
    _id: "5ebe59c76be04614f0eb1dc2",
    name: "Kota Prabumulih",
    province: "5ebe59c7b5bdac9e85774e0f",
  },
  {
    _id: "5ebe59c7cf6406ccfd1cb26d",
    name: "Kota Lubuk Linggau",
    province: "5ebe59c7b5bdac9e85774e0f",
  },
  {
    _id: "5ebe59c716a7c30ccbcf2b69",
    name: "Kota Pagar Alam",
    province: "5ebe59c7b5bdac9e85774e0f",
  },
  {
    _id: "5ebe59c7e895f7bd39cc73e8",
    name: "Kota Palembang",
    province: "5ebe59c7b5bdac9e85774e0f",
  },
  {
    _id: "5ebe59c75724c8a2b727ce39",
    name: "Kab. Ogan Ilir ",
    province: "5ebe59c7b5bdac9e85774e0f",
  },
  {
    _id: "5ebe59c7af8ec441d390ebcd",
    name: "Kab. Oku Selatan ",
    province: "5ebe59c7b5bdac9e85774e0f",
  },
  {
    _id: "5ebe59c7efb8b8911dfefa61",
    name: "Kab. Oku Timur ",
    province: "5ebe59c7b5bdac9e85774e0f",
  },
  {
    _id: "5ebe59c79398e2761f086177",
    name: "Kab. Banyuasin",
    province: "5ebe59c7b5bdac9e85774e0f",
  },
  {
    _id: "5ebe59c7eb8d1410109e6ec3",
    name: "Kab. Musi Banyuasin",
    province: "5ebe59c7b5bdac9e85774e0f",
  },
  {
    _id: "5ebe59c7e863c23be5cee1e0",
    name: "Kab. Musi Rawas",
    province: "5ebe59c7b5bdac9e85774e0f",
  },
  {
    _id: "5ebe59c78dc526c00c8a39ad",
    name: "Kab. Lahat",
    province: "5ebe59c7b5bdac9e85774e0f",
  },
  {
    _id: "5ebe59c78b8468161bb9f4fe",
    name: "Kab. Muara Enim",
    province: "5ebe59c7b5bdac9e85774e0f",
  },
  {
    _id: "5ebe59c7649682df7dc3663d",
    name: "Kab. Ogan Komering Ilir ",
    province: "5ebe59c7b5bdac9e85774e0f",
  },
  {
    _id: "5ebe59c7ff0165f1cd049207",
    name: "Kab. Ogan Komering Ulu ",
    province: "5ebe59c7b5bdac9e85774e0f",
  },
  {
    _id: "5ebe59c7c73f308c1cb1713e",
    name: "Kota Bengkulu",
    province: "5ebe59c7292f604a1f73db0d",
  },
  {
    _id: "5ebe59c709fb850c560d6f2f",
    name: "Kab. Kepahiang ",
    province: "5ebe59c7292f604a1f73db0d",
  },
  {
    _id: "5ebe59c74d08b0b457777ce6",
    name: "Kab. Lebong ",
    province: "5ebe59c7292f604a1f73db0d",
  },
  {
    _id: "5ebe59c7a3e78e670bf58926",
    name: "Kab. Muko Muko",
    province: "5ebe59c7292f604a1f73db0d",
  },
  {
    _id: "5ebe59c79ff403d68ab85078",
    name: "Kab. Seluma",
    province: "5ebe59c7292f604a1f73db0d",
  },
  {
    _id: "5ebe59c7ffb6d35fda02bb90",
    name: "Kab. Kaur",
    province: "5ebe59c7292f604a1f73db0d",
  },
  {
    _id: "5ebe59c75d07623620ea7b04",
    name: "Kab. Bengkulu Utara",
    province: "5ebe59c7292f604a1f73db0d",
  },
  {
    _id: "5ebe59c7a17a244a538fb36c",
    name: "Kab. Rejang Lebong ",
    province: "5ebe59c7292f604a1f73db0d",
  },
  {
    _id: "5ebe59c79e7b02e8f469a876",
    name: "Kab. Bengkulu Selatan",
    province: "5ebe59c7292f604a1f73db0d",
  },
  {
    _id: "5ebe59c709d545d03c2e4b77",
    name: "Kota Metro",
    province: "5ebe59c79a8140cb8270d96a",
  },
  {
    _id: "5ebe59c7c6d2304d60f7a479",
    name: "Kota Bandar Lampung",
    province: "5ebe59c79a8140cb8270d96a",
  },
  {
    _id: "5ebe59c7f41c7c039a8f5ef9",
    name: "Kab. Way Kanan",
    province: "5ebe59c79a8140cb8270d96a",
  },
  {
    _id: "5ebe59c7e9438d560d9b783d",
    name: "Kab. Lampung Timur",
    province: "5ebe59c79a8140cb8270d96a",
  },
  {
    _id: "5ebe59c78e457cd2cc1573a9",
    name: "Kab. Tanggamus",
    province: "5ebe59c79a8140cb8270d96a",
  },
  {
    _id: "5ebe59c759b101db96b47724",
    name: "Kab. Tulang Bawang",
    province: "5ebe59c79a8140cb8270d96a",
  },
  {
    _id: "5ebe59c7034f2b1dad2b814b",
    name: "Kab. Lampung Barat",
    province: "5ebe59c79a8140cb8270d96a",
  },
  {
    _id: "5ebe59c7a33e773f6eaf3143",
    name: "Kab. Lampung Utara",
    province: "5ebe59c79a8140cb8270d96a",
  },
  {
    _id: "5ebe59c70262f0e541d59538",
    name: "Kab. Lampung Tengah",
    province: "5ebe59c79a8140cb8270d96a",
  },
  {
    _id: "5ebe59c7ad52469220ad7d10",
    name: "Kab. Lampung Selatan",
    province: "5ebe59c79a8140cb8270d96a",
  },
  {
    _id: "5ebe59c73cd31c93edb38b68",
    name: "Kota Pangkal Pinang",
    province: "5ebe59c79ac6a957013a2059",
  },
  {
    _id: "5ebe59c77036a55198b9bcf7",
    name: "Kab. Bangka Timur",
    province: "5ebe59c79ac6a957013a2059",
  },
  {
    _id: "5ebe59c74ccb2f17c8d2badc",
    name: "Kab. Bangka Barat",
    province: "5ebe59c79ac6a957013a2059",
  },
  {
    _id: "5ebe59c7f56912eb5a16dbfb",
    name: "Kab. Bangka Tengah",
    province: "5ebe59c79ac6a957013a2059",
  },
  {
    _id: "5ebe59c7ce677c8e41d0323e",
    name: "Kab. Bangka Selatan",
    province: "5ebe59c79ac6a957013a2059",
  },
  {
    _id: "5ebe59c7d3b41b4049ba21b4",
    name: "Kab. Belitung",
    province: "5ebe59c79ac6a957013a2059",
  },
  {
    _id: "5ebe59c7f344d0f578af4ee1",
    name: "Kab. Bangka",
    province: "5ebe59c79ac6a957013a2059",
  },
  {
    _id: "5ebe59c77ca1bbb464fd16d0",
    name: "Kota Tanjung Pinang",
    province: "5ebe59c71d4ae9b457c74dbf",
  },
  {
    _id: "5ebe59c7959af4f58f6c61a1",
    name: "Kota Batam",
    province: "5ebe59c71d4ae9b457c74dbf",
  },
  {
    _id: "5ebe59c702a9af517d4c9122",
    name: "Kab. Lingga ",
    province: "5ebe59c71d4ae9b457c74dbf",
  },
  {
    _id: "5ebe59c7a212329799a1ceb0",
    name: "Kab. Natuna",
    province: "5ebe59c71d4ae9b457c74dbf",
  },
  {
    _id: "5ebe59c7e79577eea6ae8526",
    name: "Kab. Karimun",
    province: "5ebe59c71d4ae9b457c74dbf",
  },
  {
    _id: "5ebe59c7870e9337b7166b25",
    name: "Kab. Kepulauan Riau ",
    province: "5ebe59c71d4ae9b457c74dbf",
  },
  {
    _id: "5ebe59c73fc6994122d3c7b3",
    name: "Jakarta Timur",
    province: "5ebe59c77be4e904ae0a4666",
    partners: ["5e7b37ed606d7502a937ee87"],
  },
  {
    _id: "5ebe59c715d0b6944cee26fa",
    name: "Jakarta Selatan",
    province: "5ebe59c77be4e904ae0a4666",
    partners: ["5e7b37ed606d7502a937ee87"],
  },
  {
    _id: "5ebe59c7eac05d52bd67d681",
    name: "Jakarta Barat",
    province: "5ebe59c77be4e904ae0a4666",
    partners: ["5e7b37ed606d7502a937ee87"],
  },
  {
    _id: "5ebe59c7ee422b55062a950b",
    name: "Jakarta Utara",
    province: "5ebe59c77be4e904ae0a4666",
    partners: ["5e7b37ed606d7502a937ee87"],
  },
  {
    _id: "5ebe59c7e65f7514d410db63",
    name: "Jakarta Pusat",
    province: "5ebe59c77be4e904ae0a4666",
    partners: ["5e7b37ed606d7502a937ee87"],
  },
  {
    _id: "5ebe59c79bb56e5faf787c32",
    name: "Kab. Adm. Kepulauan seribu",
    province: "5ebe59c77be4e904ae0a4666",
  },
  {
    _id: "5ebe59c71a5813931fbea0c0",
    name: "Kota Banjar",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c783fb2153c5abae28",
    name: "Kota Tasikmalaya",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c7bf4ba18869826cd7",
    name: "Kota Cimahi",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c728d672225e320429",
    name: "Kota Depok",
    province: "5ebe59c77b4a1dd49cc25550",
    partners: ["5e7b37ed606d7502a937ee87"],
  },
  {
    _id: "5ebe59c70abba0157b3db210",
    name: "Kota Bekasi",
    province: "5ebe59c77b4a1dd49cc25550",
    partners: ["5e7b37ed606d7502a937ee87"],
  },
  {
    _id: "5ebe59c75691e01be9b7e9ca",
    name: "Kota Cirebon",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c74d9ddb0b9ef51692",
    name: "Kota Bandung",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c7d5835c19e6a22473",
    name: "Kota Sukabumi",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c77643835680bb658a",
    name: "Kota Bogor",
    province: "5ebe59c77b4a1dd49cc25550",
    partners: ["5e7b37ed606d7502a937ee87"],
  },
  {
    _id: "5ebe59c7aad92904b690f236",
    name: "Kab. Bekasi",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c75d2a9b96a247c824",
    name: "Kab. Karawang",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c72ea4ab77b7146978",
    name: "Kab. Purwakarta",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c77bf43d498f4cdba6",
    name: "Kab. Subang",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c71d6b2b9c33fceebf",
    name: "Kab. Indramayu",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c7b9623edc17df780b",
    name: "Kab. Sumedang",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c7f397866099fb9f85",
    name: "Kab. Majalengka",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c76d7dce621cf39690",
    name: "Kab. Cirebon",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c75d74e99a76f54746",
    name: "Kab. Kuningan",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c7b8a62c0794f5dbe7",
    name: "Kab. Ciamis",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c70457faf40cbe599b",
    name: "Kab. Tasikmalaya",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c7506ae437a6a1bd03",
    name: "Kab. Garut",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c74dcc5edce9761fe6",
    name: "Kab. Bandung",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c77787908b4b7c88a2",
    name: "Kab. Cianjur",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c738acf2834a8a3168",
    name: "Kab. Sukabumi",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c7c3bfed0ddfad8bd0",
    name: "Kab. Bogor",
    province: "5ebe59c77b4a1dd49cc25550",
  },
  {
    _id: "5ebe59c7d43e31574bf8696d",
    name: "Kota Tegal",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c7256f88c0038ac3fd",
    name: "Kota Pekalongan",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c7e820361dce3fa18f",
    name: "Kota Semarang",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c77b06fff7d17dc1f6",
    name: "Kota Salatiga",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c708da6187b07713c3",
    name: "Kota Surakarta",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c70661e425bc839a13",
    name: "Kota Magelang",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c765d31f506103c120",
    name: "Kab. Brebes",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c7753f9142c790edc0",
    name: "Kab. Tegal",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c7df4bd7339c8b2e9a",
    name: "Kab. Pemalang",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c78fadfb6d8def2dbf",
    name: "Kab. Pekalongan",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c721e2b1abee4084c9",
    name: "Kab. Batang",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c7684c448af3526115",
    name: "Kab. Kendal",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c7221cd5fa79e5006d",
    name: "Kab. Temanggung",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c788d927d78cda4abb",
    name: "Kab. Semarang",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c7843bfb3ccf2bb3e7",
    name: "Kab. Demak",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c7e675ae3089ba0748",
    name: "Kab. Jepara",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c7bcbc96c348c37723",
    name: "Kab. Kudus",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c7fed43091574cddef",
    name: "Kab. Pati",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c7d27955b99f115935",
    name: "Kab. Rembang",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c78563758622d104bb",
    name: "Kab. Blora",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c78cd825c351debccb",
    name: "Kab. Grobogan",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c70a4a2e29d56d3237",
    name: "Kab. Sragen",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c73fc9c554d3ffb16c",
    name: "Kab. Karanganyar",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c77811a5771046698b",
    name: "Kab. Wonogiri",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c77692ab4dc3265996",
    name: "Kab. Sukoharjo",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c761809e62e82c997d",
    name: "Kab. Klaten",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c708e0a8464608e10d",
    name: "Kab. Boyolali",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c7c53e28bc1b7b3c7e",
    name: "Kab. Magelang",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c71859a767c0725012",
    name: "Kab. Wonosobo",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c7661cb5216c1aa640",
    name: "Kab. Purworejo",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c71fec07fe0387f244",
    name: "Kab. Kebumen",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c792567502f8cd6902",
    name: "Kab. Banjarnegara",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c7329f112d6f783102",
    name: "Kab. Purbalingga",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c729f264c6d60216dd",
    name: "Kab. Banyumas",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c76b573aac974e25eb",
    name: "Kab. Cilacap",
    province: "5ebe59c787796396bbed0119",
  },
  {
    _id: "5ebe59c7b0070e63e41f2801",
    name: "Kota Yogyakarta",
    province: "5ebe59c732aad2eb85694629",
  },
  {
    _id: "5ebe59c71456b350b340b31e",
    name: "Kab. Sleman",
    province: "5ebe59c732aad2eb85694629",
  },
  {
    _id: "5ebe59c7824386592cfec2d2",
    name: "Kab. Gunung Kidul",
    province: "5ebe59c732aad2eb85694629",
  },
  {
    _id: "5ebe59c7bea6ca2e97cd736d",
    name: "Kab. Bantul",
    province: "5ebe59c732aad2eb85694629",
  },
  {
    _id: "5ebe59c76440935e0171dcaf",
    name: "Kab. Kulon Progo",
    province: "5ebe59c732aad2eb85694629",
  },
  {
    _id: "5ebe59c766cc7f8abfe8d419",
    name: "Batu",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7924a91c37df8ca38",
    name: "Kota Surabaya",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c74ac91058f58dce07",
    name: "Kota Madiun",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7e0f7d0329c4bb074",
    name: "Kota Mojokerto",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7f4cb28125ae56592",
    name: "Kota Pasuruan",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7f41dee9267f812f8",
    name: "Kota Probolinggo",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c711304e8ba631bdfa",
    name: "Kota Malang",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7e19f81696bbc6367",
    name: "Kota Blitar",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7e54355581516ccbe",
    name: "Kota Kediri",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7bff1c2784d689a12",
    name: "Kab. Sumenep",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c710b5d1d30180eba9",
    name: "Kab. Pamekasan",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c71f0c246389c63cd5",
    name: "Kab. Sampang",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c74f3885254a840d76",
    name: "Kab. Bangkalan",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7856580fb4d89ac4d",
    name: "Kab. Gresik",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c73f620b8e1c9e5107",
    name: "Kab. Lamongan",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c76fb5ee34ae4d3584",
    name: "Kab. Tuban",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7a468a47a06751a7d",
    name: "Kab. Bojonegoro",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7d7402b511f2624f7",
    name: "Kab. Ngawi",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7d587d7a28a5b6a7c",
    name: "Kab. Magetan",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7c5e8cd76bad55976",
    name: "Kab. Madiun",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c70cae071aeb02b318",
    name: "Kab. Nganjuk",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7951308714e0f0c0d",
    name: "Kab. Jombang",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7e33eb77f2c8ad321",
    name: "Kab. Mojokerto",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7cb6c50dd4bb33531",
    name: "Kab. Sidoarjo",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c759929c3a5aff2f3d",
    name: "Kab. Pasuruan",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7b328a2ee7740f37b",
    name: "Kab. Probolinggo",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c73ea5afadbe31097c",
    name: "Kab. Situbondo",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7f39e63be6d2f6da3",
    name: "Kab. Bondowoso",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7be5c36430a7a800d",
    name: "Kab. Banyuwangi",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7ec109c4c80910555",
    name: "Kab. Jember",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c70c1fc966fc2aa4a5",
    name: "Kab. Lumajang",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c77fae139da15e08c5",
    name: "Kab. Malang",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c71952df9003a16438",
    name: "Kab. Kediri",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7623aa440b12aeeb4",
    name: "Kab. Blitar",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c71040e2664d9c2da1",
    name: "Kab. Tulungagung",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7648c9ba0640c2357",
    name: "Kab. Trenggalek",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7944ae1cecf587fca",
    name: "Kab. Ponorogo",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c7d5a672f7a7f28a57",
    name: "Kab. Pacitan",
    province: "5ebe59c779cd672f5d862718",
  },
  {
    _id: "5ebe59c770aa0b77ff0f5577",
    name: "Kota Cilegon",
    province: "5ebe59c76124a6115b29bb97",
  },
  {
    _id: "5ebe59c7ddc7b0a2e29de800",
    name: "Kota Tangerang",
    province: "5ebe59c76124a6115b29bb97",
    partners: ["5e7b37ed606d7502a937ee87"],
  },
  {
    _id: "5f86bab79350f7fbe35ff23d",
    name: "Kota Tangerang Selatan",
    province: "5ebe59c76124a6115b29bb97",
    partners: ["5e7b37ed606d7502a937ee87"],
  },
  {
    _id: "5ebe59c7888e0e2a78e5cb52",
    name: "Kab. Serang",
    province: "5ebe59c76124a6115b29bb97",
  },
  {
    _id: "5ebe59c777adb44946db3b69",
    name: "Kab. Tangerang",
    province: "5ebe59c76124a6115b29bb97",
    partners: ["5e7b37ed606d7502a937ee87"],
  },
  {
    _id: "5ebe59c7571271b6a2730bab",
    name: "Kab. Lebak",
    province: "5ebe59c76124a6115b29bb97",
  },
  {
    _id: "5ebe59c70f9802fb5643d1b3",
    name: "Kab. Pandeglang",
    province: "5ebe59c76124a6115b29bb97",
  },
  {
    _id: "5ebe59c7f622036169db8f05",
    name: "Kota Denpasar",
    province: "5ebe59c77227772914eb46f1",
  },
  {
    _id: "5ebe59c7b75d95f3ea967d94",
    name: "Kab. Buleleng",
    province: "5ebe59c77227772914eb46f1",
  },
  {
    _id: "5ebe59c773d1547d01c357cc",
    name: "Kab. Karangasem",
    province: "5ebe59c77227772914eb46f1",
  },
  {
    _id: "5ebe59c7595542517287fe1f",
    name: "Kab. Bangli",
    province: "5ebe59c77227772914eb46f1",
  },
  {
    _id: "5ebe59c7b1a7728efc461fb4",
    name: "Kab. Klungkung",
    province: "5ebe59c77227772914eb46f1",
  },
  {
    _id: "5ebe59c73775fe79bed461c3",
    name: "Kab. Gianyar",
    province: "5ebe59c77227772914eb46f1",
  },
  {
    _id: "5ebe59c7dc523fc2e5c1c5a1",
    name: "Kab. Badung",
    province: "5ebe59c77227772914eb46f1",
  },
  {
    _id: "5ebe59c77e867252a7791571",
    name: "Kab. Tabanan",
    province: "5ebe59c77227772914eb46f1",
  },
  {
    _id: "5ebe59c7ba6b231d07af25bc",
    name: "Kab. Jembarana",
    province: "5ebe59c77227772914eb46f1",
  },
  {
    _id: "5ebe59c7ed53f95911c903ef",
    name: "Kota Bima",
    province: "5ebe59c793429485f2e42538",
  },
  {
    _id: "5ebe59c7b3dfcc53df489a68",
    name: "Kota Mataram",
    province: "5ebe59c793429485f2e42538",
  },
  {
    _id: "5ebe59c7efb4b71564f9a727",
    name: "Kab. Sumbawa Barat",
    province: "5ebe59c793429485f2e42538",
  },
  {
    _id: "5ebe59c76779f69e326282fc",
    name: "Kab. Bima",
    province: "5ebe59c793429485f2e42538",
  },
  {
    _id: "5ebe59c7b2abb45fe8ad2ad0",
    name: "Kab. Dompu",
    province: "5ebe59c793429485f2e42538",
  },
  {
    _id: "5ebe59c776e037ef9e03efa6",
    name: "Kab. Sumbawa ",
    province: "5ebe59c793429485f2e42538",
  },
  {
    _id: "5ebe59c77e9dcfb7f5f4ee4b",
    name: "Kab. Lombok Timur",
    province: "5ebe59c793429485f2e42538",
  },
  {
    _id: "5ebe59c70b1c6fa9f71f87b5",
    name: "Kab. Lombok Tengah",
    province: "5ebe59c793429485f2e42538",
  },
  {
    _id: "5ebe59c74f5f8420108d57eb",
    name: "Kab. Lombok Barat",
    province: "5ebe59c793429485f2e42538",
  },
  {
    _id: "5ebe59c70ef88bbb7db83313",
    name: "Kota Kupang",
    province: "5ebe59c7ec5b65ec490da9ba",
  },
  {
    _id: "5ebe59c79f46a7f49acf674d",
    name: "Kab. Manggarai Barat",
    province: "5ebe59c7ec5b65ec490da9ba",
  },
  {
    _id: "5ebe59c7d8505b1b56059dbd",
    name: "Kab. Rote Ndao",
    province: "5ebe59c7ec5b65ec490da9ba",
  },
  {
    _id: "5ebe59c7055117c559a34bde",
    name: "Kab. Lembata",
    province: "5ebe59c7ec5b65ec490da9ba",
  },
  {
    _id: "5ebe59c7e5ca9f4add43891d",
    name: "Kab. Sumba Barat",
    province: "5ebe59c7ec5b65ec490da9ba",
  },
  {
    _id: "5ebe59c796a80ee81f75cfad",
    name: "Kab. Sumba Timur",
    province: "5ebe59c7ec5b65ec490da9ba",
  },
  {
    _id: "5ebe59c7384241dbc825e2d5",
    name: "Kab. Manggarai",
    province: "5ebe59c7ec5b65ec490da9ba",
  },
  {
    _id: "5ebe59c7861032bd38d32802",
    name: "Kab. Ngada",
    province: "5ebe59c7ec5b65ec490da9ba",
  },
  {
    _id: "5ebe59c7327dd1c45b0c0929",
    name: "Kab. Ende",
    province: "5ebe59c7ec5b65ec490da9ba",
  },
  {
    _id: "5ebe59c7b260d81cf4ed4888",
    name: "Kab. Sikka",
    province: "5ebe59c7ec5b65ec490da9ba",
  },
  {
    _id: "5ebe59c7dd1228b797a16fca",
    name: "Kab. Flores Timur",
    province: "5ebe59c7ec5b65ec490da9ba",
  },
  {
    _id: "5ebe59c79fd7111c0a179edb",
    name: "Kab. Alor",
    province: "5ebe59c7ec5b65ec490da9ba",
  },
  {
    _id: "5ebe59c76d144f173107b733",
    name: "Kab. Belu",
    province: "5ebe59c7ec5b65ec490da9ba",
  },
  {
    _id: "5ebe59c7ce7474ad5fd9dfe1",
    name: "Kab. Timor Tengah Utara",
    province: "5ebe59c7ec5b65ec490da9ba",
  },
  {
    _id: "5ebe59c705a50258ebd36dc8",
    name: "Kab. Timor Tengah Selatan",
    province: "5ebe59c7ec5b65ec490da9ba",
  },
  {
    _id: "5ebe59c7457b3b5977187c2b",
    name: "Kab. Kupang",
    province: "5ebe59c7ec5b65ec490da9ba",
  },
  {
    _id: "5ebe59c77560e21c9e3fc94f",
    name: "Kota Singkawang",
    province: "5ebe59c76b1df221f9664e6b",
  },
  {
    _id: "5ebe59c72dd30389bd487c21",
    name: "Kota Pontianak",
    province: "5ebe59c76b1df221f9664e6b",
  },
  {
    _id: "5ebe59c71ff6b0cd6a3e0e1b",
    name: "Kab. Sekadau ",
    province: "5ebe59c76b1df221f9664e6b",
  },
  {
    _id: "5ebe59c7d09d981e3b318986",
    name: "Kab. Melawi ",
    province: "5ebe59c76b1df221f9664e6b",
  },
  {
    _id: "5ebe59c7ef3c803d384671f9",
    name: "Kab. Landak",
    province: "5ebe59c76b1df221f9664e6b",
  },
  {
    _id: "5ebe59c7298cf06ce19b7fd7",
    name: "Kab. Bengkayang",
    province: "5ebe59c76b1df221f9664e6b",
  },
  {
    _id: "5ebe59c71cf0206292d3de91",
    name: "Kab. Kapuas Hulu",
    province: "5ebe59c76b1df221f9664e6b",
  },
  {
    _id: "5ebe59c7ef83a26d3400e8ed",
    name: "Kab. Sintang ",
    province: "5ebe59c76b1df221f9664e6b",
  },
  {
    _id: "5ebe59c714154992801a4787",
    name: "Kab. Ketapang",
    province: "5ebe59c76b1df221f9664e6b",
  },
  {
    _id: "5ebe59c7d2f2cfa72d344c15",
    name: "Kab. Sanggau ",
    province: "5ebe59c76b1df221f9664e6b",
  },
  {
    _id: "5ebe59c7abdbbb3081c99234",
    name: "Kab. Pontianak",
    province: "5ebe59c76b1df221f9664e6b",
  },
  {
    _id: "5ebe59c76f32a216af15ce7b",
    name: "Kab. Sambas",
    province: "5ebe59c76b1df221f9664e6b",
  },
  {
    _id: "5ebe59c7966afa72cae1a57d",
    name: "Kota Palangkaraya",
    province: "5ebe59c722dad134960b5ad3",
  },
  {
    _id: "5ebe59c7d8b3c48ff4deada9",
    name: "Kab. Barito Timur",
    province: "5ebe59c722dad134960b5ad3",
  },
  {
    _id: "5ebe59c73bf63a6b55bae982",
    name: "Kab. Murung Raya",
    province: "5ebe59c722dad134960b5ad3",
  },
  {
    _id: "5ebe59c7e5a2111520aded38",
    name: "Kab. Pulang Pisau",
    province: "5ebe59c722dad134960b5ad3",
  },
  {
    _id: "5ebe59c765c564b862150300",
    name: "Kab. Gunung Mas",
    province: "5ebe59c722dad134960b5ad3",
  },
  {
    _id: "5ebe59c73bcbef9d82d167c8",
    name: "Kab. Lamandau",
    province: "5ebe59c722dad134960b5ad3",
  },
  {
    _id: "5ebe59c7d5f4e7add9b7fcc2",
    name: "Kab. Sukamara",
    province: "5ebe59c722dad134960b5ad3",
  },
  {
    _id: "5ebe59c7dad0b9b89f9e8a4b",
    name: "Kab. Seruyan",
    province: "5ebe59c722dad134960b5ad3",
  },
  {
    _id: "5ebe59c76c8b7e6febc37100",
    name: "Kab. Katingin",
    province: "5ebe59c722dad134960b5ad3",
  },
  {
    _id: "5ebe59c73835fd32dac9f252",
    name: "Kab. Barito Utara",
    province: "5ebe59c722dad134960b5ad3",
  },
  {
    _id: "5ebe59c7f7bf623019957bdd",
    name: "Kab. Barito Selatan",
    province: "5ebe59c722dad134960b5ad3",
  },
  {
    _id: "5ebe59c73684cc921e27cb62",
    name: "Kab. Kapuas",
    province: "5ebe59c722dad134960b5ad3",
  },
  {
    _id: "5ebe59c751fe90d5c74e0a11",
    name: "Kab. Kotawaringin Timur",
    province: "5ebe59c722dad134960b5ad3",
  },
  {
    _id: "5ebe59c72f69acf928fddb7b",
    name: "Kab. Kotawaringin Barat",
    province: "5ebe59c722dad134960b5ad3",
  },
  {
    _id: "5ebe59c77f3003b7ba1cc0a8",
    name: "Kota Banjarbaru",
    province: "5ebe59c7442b9f01474252e6",
  },
  {
    _id: "5ebe59c73ed9b2bb8ff8dce1",
    name: "Kota Banjarmasin",
    province: "5ebe59c7442b9f01474252e6",
  },
  {
    _id: "5ebe59c78667d71b5ff17ffb",
    name: "Kab. Balangan",
    province: "5ebe59c7442b9f01474252e6",
  },
  {
    _id: "5ebe59c77d577b7a246ef31d",
    name: "Kab. Tanah Bambu",
    province: "5ebe59c7442b9f01474252e6",
  },
  {
    _id: "5ebe59c7c8a1c08acfb9dd4e",
    name: "Kab. Tabalong",
    province: "5ebe59c7442b9f01474252e6",
  },
  {
    _id: "5ebe59c7713ccbb44883d67d",
    name: "Kab. Hulu Sungai Utara",
    province: "5ebe59c7442b9f01474252e6",
  },
  {
    _id: "5ebe59c7e43238c1684c878c",
    name: "Kab. Hulu Sungai Tengah",
    province: "5ebe59c7442b9f01474252e6",
  },
  {
    _id: "5ebe59c7bcd5c7ef49ebfc80",
    name: "Kab. Hulu Sungai Selatan",
    province: "5ebe59c7442b9f01474252e6",
  },
  {
    _id: "5ebe59c74feb1c64dd401d00",
    name: "Kab. Tapin",
    province: "5ebe59c7442b9f01474252e6",
  },
  {
    _id: "5ebe59c7944d266f9fac2e70",
    name: "Kab. Barito Kuala",
    province: "5ebe59c7442b9f01474252e6",
  },
  {
    _id: "5ebe59c71856ff9098c98125",
    name: "Kab. Banjar",
    province: "5ebe59c7442b9f01474252e6",
  },
  {
    _id: "5ebe59c7b956944d8a4c7085",
    name: "Kab. Kotabaru",
    province: "5ebe59c7442b9f01474252e6",
  },
  {
    _id: "5ebe59c7e1cf331aabbc94ee",
    name: "Kab. Tanah Laut",
    province: "5ebe59c7442b9f01474252e6",
  },
  {
    _id: "5ebe59c7165da7cf10d462eb",
    name: "Kota Bontang",
    province: "5ebe59c70d35a5ec8a085035",
  },
  {
    _id: "5ebe59c7df9137e43069781c",
    name: "Kota Tarakan",
    province: "5ebe59c70d35a5ec8a085035",
  },
  {
    _id: "5ebe59c7273ee2b4f1db0282",
    name: "Kota Samarinda",
    province: "5ebe59c70d35a5ec8a085035",
  },
  {
    _id: "5ebe59c7303175bdc919b8ab",
    name: "Kota Balikpapan",
    province: "5ebe59c70d35a5ec8a085035",
  },
  {
    _id: "5ebe59c70cd42202e30b1fda",
    name: "Kab. Penajam Paser Utara",
    province: "5ebe59c70d35a5ec8a085035",
  },
  {
    _id: "5ebe59c7a3578da249bb64d8",
    name: "Kab. Kutai Timur",
    province: "5ebe59c70d35a5ec8a085035",
  },
  {
    _id: "5ebe59c7bd529e9eda2739bf",
    name: "Kab. Kutai Barat",
    province: "5ebe59c70d35a5ec8a085035",
  },
  {
    _id: "5ebe59c7843421dffab4bd55",
    name: "Kab. Malinau",
    province: "5ebe59c70d35a5ec8a085035",
  },
  {
    _id: "5ebe59c7f25526a467016921",
    name: "Kab. Nunukan",
    province: "5ebe59c70d35a5ec8a085035",
  },
  {
    _id: "5ebe59c735f4efdc6a4ac2e7",
    name: "Kab. Bulungan",
    province: "5ebe59c70d35a5ec8a085035",
  },
  {
    _id: "5ebe59c7aad8678822bab9db",
    name: "Kab. Berau",
    province: "5ebe59c70d35a5ec8a085035",
  },
  {
    _id: "5ebe59c737e71e5b2e81795d",
    name: "Kab. Kutai Kertanegara",
    province: "5ebe59c70d35a5ec8a085035",
  },
  {
    _id: "5ebe59c79606d76bcda5f426",
    name: "Kab. Pasir",
    province: "5ebe59c70d35a5ec8a085035",
  },
  {
    _id: "5ebe59c7a1504fd45f06d52c",
    name: "Kota Tomohon",
    province: "5ebe59c726e6c37ce458a267",
  },
  {
    _id: "5ebe59c7b420863b86489d14",
    name: "Kota Bitung",
    province: "5ebe59c726e6c37ce458a267",
  },
  {
    _id: "5ebe59c74e456293f3fd93e1",
    name: "Kota Manado",
    province: "5ebe59c726e6c37ce458a267",
  },
  {
    _id: "5ebe59c7ea41918ee8eb8330",
    name: "Kab. Minahasa Utara",
    province: "5ebe59c726e6c37ce458a267",
  },
  {
    _id: "5ebe59c7b70412bb3b1c9c59",
    name: "Kab. Minahasa Selatan",
    province: "5ebe59c726e6c37ce458a267",
  },
  {
    _id: "5ebe59c70927cffe861ccab3",
    name: "Kab. Kepulauan Talaud",
    province: "5ebe59c726e6c37ce458a267",
  },
  {
    _id: "5ebe59c7b9fe6dad24552e37",
    name: "Kab. Kepulauan Sangihe",
    province: "5ebe59c726e6c37ce458a267",
  },
  {
    _id: "5ebe59c74e4dbf4753cb0a42",
    name: "Kab. Minahasa ",
    province: "5ebe59c726e6c37ce458a267",
  },
  {
    _id: "5ebe59c7cbe313b167ffa9e7",
    name: "Kab. Bolaang Mangondow",
    province: "5ebe59c726e6c37ce458a267",
  },
  {
    _id: "5ebe59c7972ae0ac7397757f",
    name: "Kota Palu",
    province: "5ebe59c79f039123b8b412c5",
  },
  {
    _id: "5ebe59c73e9b11832147cc50",
    name: "Kab. Tojo Una Una",
    province: "5ebe59c79f039123b8b412c5",
  },
  {
    _id: "5ebe59c7ac492aa46520df0d",
    name: "Kab. Parigi Moutong",
    province: "5ebe59c79f039123b8b412c5",
  },
  {
    _id: "5ebe59c700a0929fa99d98ba",
    name: "Kab. Banggai Kepulauan",
    province: "5ebe59c79f039123b8b412c5",
  },
  {
    _id: "5ebe59c731dcbb7966ca7d7f",
    name: "Kab. Morowali",
    province: "5ebe59c79f039123b8b412c5",
  },
  {
    _id: "5ebe59c7aa1cb0b3c1809827",
    name: "Kab. Buol",
    province: "5ebe59c79f039123b8b412c5",
  },
  {
    _id: "5ebe59c7271f422e3a78710b",
    name: "Kab. Toloi Toli",
    province: "5ebe59c79f039123b8b412c5",
  },
  {
    _id: "5ebe59c7f15480b148ffbe79",
    name: "Kab. Donggala",
    province: "5ebe59c79f039123b8b412c5",
  },
  {
    _id: "5ebe59c7549720ce3b53a551",
    name: "Kab. Poso ",
    province: "5ebe59c79f039123b8b412c5",
  },
  {
    _id: "5ebe59c7ae3dd562dbcb5231",
    name: "Kab. Banggai",
    province: "5ebe59c79f039123b8b412c5",
  },
  {
    _id: "5ebe59c77334568ebc50cbde",
    name: "Kota Palopo",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c74de708427d5107eb",
    name: "Kota Pare Pare",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c76041fedda2e85005",
    name: "Kota Makasar",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c7eca51fd95b193aa1",
    name: "Kab. Luwu Timur",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c7f8b0818a466e1b02",
    name: "Kab. Luwu Utara",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c796269101127dfed0",
    name: "Kab. Tana Toraja",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c723f894d9286bab7f",
    name: "Kab. Luwu",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c713a58bf5c2de4f59",
    name: "Kab. Enrekang",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c7823a58bea2eae485",
    name: "Kab. Pinrang",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c7eb41db5525e98a9a",
    name: "Kab. Sidenreng Rapang",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c75cdb38c048c0e71a",
    name: "Kab. Wajo",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c761c01eae88d561c6",
    name: "Kab. Soppeng",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c72b0bf30e627fc1f9",
    name: "Kab. Barru",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c72dbbc8648ea93dd5",
    name: "Kab. Pangkajene Kep.",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c7d7abf3219c894408",
    name: "Kab. Maros",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c753abb5180745c37b",
    name: "Kab. Bone",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c7ae35d6b7b137b0e0",
    name: "Kab. Sinjai",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c79ca6347506bf2441",
    name: "Kab. Gowa",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c7eba089be3640edb4",
    name: "Kab. Takalar",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c712cea668e35de996",
    name: "Kab. Jeneponto.",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c79ffb5a3f6c2cda22",
    name: "Kab. Bantaeng",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c75d28e6ed32e9eb27",
    name: "Kab. Bulukumba",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c7d35ecf4070cb47c2",
    name: "Kab. Selayar",
    province: "5ebe59c7e60bbc66d3935eb2",
  },
  {
    _id: "5ebe59c776088c494ba89d20",
    name: "Kota Bau Bau",
    province: "5ebe59c73244a285714d5a55",
  },
  {
    _id: "5ebe59c79511a513a969d8b7",
    name: "Kota Kendari",
    province: "5ebe59c73244a285714d5a55",
  },
  {
    _id: "5ebe59c761c478b8274dd1eb",
    name: "Kab. Kolaka Utara",
    province: "5ebe59c73244a285714d5a55",
  },
  {
    _id: "5ebe59c7014ae8c2e49f45be",
    name: "Kab. Wakatobi",
    province: "5ebe59c73244a285714d5a55",
  },
  {
    _id: "5ebe59c7f2ce69c10fa9b90b",
    name: "Kab. Bombana",
    province: "5ebe59c73244a285714d5a55",
  },
  {
    _id: "5ebe59c7f469f446eeb42271",
    name: "Kab. Konawe Selatan",
    province: "5ebe59c73244a285714d5a55",
  },
  {
    _id: "5ebe59c7bf5560c0652b3c7a",
    name: "Kab. Buton",
    province: "5ebe59c73244a285714d5a55",
  },
  {
    _id: "5ebe59c7e7e24b174d7f18e5",
    name: "Kab. Muna",
    province: "5ebe59c73244a285714d5a55",
  },
  {
    _id: "5ebe59c7feee61234e88bdf0",
    name: "Kab. Konawe",
    province: "5ebe59c73244a285714d5a55",
  },
  {
    _id: "5ebe59c790d044568943c04e",
    name: "Kab. Kolaka",
    province: "5ebe59c73244a285714d5a55",
  },
  {
    _id: "5ebe59c7946356c4b87ad7d8",
    name: "Kota Gorontalo",
    province: "5ebe59c7d97a7778d74d7f87",
  },
  {
    _id: "5ebe59c7dbf41be05bf8d94e",
    name: "Kab. Pohuwato",
    province: "5ebe59c7d97a7778d74d7f87",
  },
  {
    _id: "5ebe59c7fca35dd5f379bdd0",
    name: "Kab. Bone Bolango",
    province: "5ebe59c7d97a7778d74d7f87",
  },
  {
    _id: "5ebe59c731218d90b0029090",
    name: "Kab. Boalemo",
    province: "5ebe59c7d97a7778d74d7f87",
  },
  {
    _id: "5ebe59c71fb6ae2da867cfdf",
    name: "Kab. Gorontalo",
    province: "5ebe59c7d97a7778d74d7f87",
  },
  {
    _id: "5ebe59c71c88d8e0910d18f2",
    name: "Kab. Gorontalo Utara",
    province: "5ebe59c7d97a7778d74d7f87",
  },
  {
    _id: "5ebe59c7aebc96eaffcbcd08",
    name: "Kab. Majene",
    province: "5ebe59c7e84e95761c11fe17",
  },
  {
    _id: "5ebe59c7b64d83b4fe3a06bc",
    name: "Kab. Polowali Mamasa",
    province: "5ebe59c7e84e95761c11fe17",
  },
  {
    _id: "5ebe59c79925e18d959fd1da",
    name: "Kab. Mamasa",
    province: "5ebe59c7e84e95761c11fe17",
  },
  {
    _id: "5ebe59c75afcca8f1724d9c2",
    name: "Kab. Mamuju",
    province: "5ebe59c7e84e95761c11fe17",
  },
  {
    _id: "5ebe59c7c140dc4f28e786fe",
    name: "Kab. Mamuju Utara",
    province: "5ebe59c7e84e95761c11fe17",
  },
  {
    _id: "5ebe59c72e75c5fb637abb2b",
    name: "Kota Ambon",
    province: "5ebe59c7fc60931cbebaf907",
  },
  {
    _id: "5ebe59c76601ecd063e0bf34",
    name: "Kab. Kepulauan Aru",
    province: "5ebe59c7fc60931cbebaf907",
  },
  {
    _id: "5ebe59c73de72d8ef5f30b0c",
    name: "Kab. Seram Bagian Barat ",
    province: "5ebe59c7fc60931cbebaf907",
  },
  {
    _id: "5ebe59c7131132099fa5f3f3",
    name: "Kab. Seram Bagian Timur",
    province: "5ebe59c7fc60931cbebaf907",
  },
  {
    _id: "5ebe59c7abf550570ae89c58",
    name: "Kab. Buru",
    province: "5ebe59c7fc60931cbebaf907",
  },
  {
    _id: "5ebe59c700ddde1f28a15fa8",
    name: "Kab. Maluku Tenggara Brt",
    province: "5ebe59c7fc60931cbebaf907",
  },
  {
    _id: "5ebe59c7df32a12d5763fed3",
    name: "Kab. Maluku Tenggara ",
    province: "5ebe59c7fc60931cbebaf907",
  },
  {
    _id: "5ebe59c700c08b4783e14a3c",
    name: "Kab. Maluku Tengah ",
    province: "5ebe59c7fc60931cbebaf907",
  },
  {
    _id: "5ebe59c779d7a70914a6c46a",
    name: "Kota Tidore Kepulauan",
    province: "5ebe59c72467d80ae35c9231",
  },
  {
    _id: "5ebe59c702afde3df9bb1704",
    name: "Kota Ternate",
    province: "5ebe59c72467d80ae35c9231",
  },
  {
    _id: "5ebe59c7a69158928a08a1b3",
    name: "Kab. Halmahera Timur",
    province: "5ebe59c72467d80ae35c9231",
  },
  {
    _id: "5ebe59c72a71f895a060aa03",
    name: "Kab. Kepulauan Sula",
    province: "5ebe59c72467d80ae35c9231",
  },
  {
    _id: "5ebe59c71a396ee1dcd8af75",
    name: "Kab. Halmahera Selatan",
    province: "5ebe59c72467d80ae35c9231",
  },
  {
    _id: "5ebe59c772bb476f1aa28bea",
    name: "Kab. Halmahera Utara",
    province: "5ebe59c72467d80ae35c9231",
  },
  {
    _id: "5ebe59c74c8bbaaee69c66a6",
    name: "Kab. Halmahera Tengah",
    province: "5ebe59c72467d80ae35c9231",
  },
  {
    _id: "5ebe59c77fceb21aeaf985d1",
    name: "Kab. Halmahera Barat",
    province: "5ebe59c72467d80ae35c9231",
  },
  {
    _id: "5ebe59c7c0df866f601e95a5",
    name: "Kota Jayapura",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c7e4801dc8d871f2d9",
    name: "Kab. Supiori",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c716e3851cf5db6465",
    name: "Kab. Asmat",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c74191a61e409aa94e",
    name: "Kab. Mappi",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c7f9fe3cd610ea516c",
    name: "Kab. Boven Digoel",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c703186e9fc3112531",
    name: "Kab. Waropen",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c7879c513a67fbb9c3",
    name: "Kab. Tolikara",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c7296bbe35d0d7b524",
    name: "Kab. Yahukimo",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c73e5aacc3d0e7a01d",
    name: "Kab. Pegunungan Bintang",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c7f8921b29a70becf2",
    name: "Kab. Keerom",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c7a09b6924103f4205",
    name: "Kab. Sarmi",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c738f12ea9cfd03f25",
    name: "Kab. Mimika",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c78ea3f53606cd84ed",
    name: "Kab. Paniai",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c76d9a27bfc08bc9f7",
    name: "Kab. Puncak Jaya",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c7fab5a88fe0b51275",
    name: "Kab. Biak Numfor",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c78ab693325c857659",
    name: "Kab. Yapen Waropen",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c767604667bb33428b",
    name: "Kab. Nabire",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c77dfcf2d7cea5f25c",
    name: "Kab. Jayapura",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c7eded68aa42b4f7ad",
    name: "Kab. Jayawijaya",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c7a9f95e348e05a344",
    name: "Kab. Merauke",
    province: "5ebe59c765f9660d94a8afc0",
  },
  {
    _id: "5ebe59c7539baa9bdf06f889",
    name: "Kota Sorong",
    province: "5ebe59c7b7c0c5e7bebef696",
  },
  {
    _id: "5ebe59c7973f9804803914c4",
    name: "Kab. Kaima",
    province: "5ebe59c7b7c0c5e7bebef696",
  },
  {
    _id: "5ebe59c791432b432850a50a",
    name: "Kab. Teluk Wondama",
    province: "5ebe59c7b7c0c5e7bebef696",
  },
  {
    _id: "5ebe59c783c35d81a5aa6d4c",
    name: "Kab. Teluk Bentuni",
    province: "5ebe59c7b7c0c5e7bebef696",
  },
  {
    _id: "5ebe59c74c0a4be55a2b7a12",
    name: "Kab. Raja Ampat",
    province: "5ebe59c7b7c0c5e7bebef696",
  },
  {
    _id: "5ebe59c75bc4e56f43d54c01",
    name: "Kab. Sorong Selatan",
    province: "5ebe59c7b7c0c5e7bebef696",
  },
  {
    _id: "5ebe59c78676da8c61f5b2c5",
    name: "Kab. Fak Fak",
    province: "5ebe59c7b7c0c5e7bebef696",
  },
  {
    _id: "5ebe59c75ed715d22e5fa6fa",
    name: "Kab. Manokwari",
    province: "5ebe59c7b7c0c5e7bebef696",
  },
  {
    _id: "5ebe59c76d23dd09f9fb39ac",
    name: "Kab. Sorong",
    province: "5ebe59c7b7c0c5e7bebef696",
  },
];

module.exports = [
  {
    model: "City",
    documents: cities
  }
]